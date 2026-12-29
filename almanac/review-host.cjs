"use strict";
// Desktop-only host. Neither the game nor the panel receives the reader's
// contents, file path, service handle or stamp. Open always starts veiled.
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { BrowserWindow, dialog, ipcMain, powerMonitor, screen } = require("electron");
const file = path.join(__dirname, "review.html");
const views = ["Timeline", "Keepsakes", "Search"];
let current;
function close() {
  if (current && !current.isDestroyed()) current.destroy();
}
function open(desk, view = "Timeline") {
  if (!views.includes(view) || typeof desk !== "function") return;
  close();
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const win = current = new BrowserWindow({
    width: Math.min(1160, width), height: Math.min(760, height), minWidth: 700, minHeight: 480,
    title: "Private journal", backgroundColor: "#1c102e", show: false, alwaysOnTop: true,
    webPreferences: {
      partition: "private-journal", sandbox: true, nodeIntegration: false, devTools: false,
      contextIsolation: true, preload: path.join(__dirname, "review-preload.cjs"),
    },
  });
  const contents = win.webContents;
  win.removeMenu();
  contents.setWindowOpenHandler(() => ({action:"deny"}));
  contents.on("will-navigate", e => e.preventDefault());
  contents.session.setPermissionRequestHandler((_wc,_type,cb) => cb(false));
  const channel = "journal:review";
  let page, busy = false, checking = false, expires = Date.now()+120000;
  const active = () => current === win && !win.isDestroyed() && Date.now()<expires &&
    ["idle","active"].includes(powerMonitor.getSystemIdleState(1));
  function stop() { if(current===win)close(); }
  async function valid(stamp) {
    if (!active()) return false;
    const result = await desk("valid",{ stamp, private:true });
    return active() && result.state==="on" && result.ok===true && result.stamp===stamp;
  }
  const timer = setInterval(async () => {
    if (!active()) return stop();
    if (!page || checking) return;
    checking=true;
    const prior=page;
    try {
      if (!await valid(prior.stamp) && prior===page) stop();
    } catch { stop(); } finally { checking=false; }
  },1500);
  const events=["lock-screen","suspend","shutdown"];
  for(const event of events)powerMonitor.on(event,stop);
  contents.on("render-process-gone",stop);
  win.on("unresponsive",stop);
  win.once("closed",()=>{
    clearInterval(timer);
    for(const event of events)powerMonitor.off(event,stop);
    page=null;
    if(current===win){current=null;ipcMain.removeHandler(channel);}
  });
  ipcMain.handle(channel,async (event,action,input={})=>{
    if(event.sender!==contents || event.senderFrame!==contents.mainFrame ||
       contents.getURL()!==pathToFileURL(file).href || busy || !active())return null;
    if(action==="view")return view;
    busy=true;
    try {
      if(action==="review"||action==="older"){
        if(action==="older"&&!page?.next)return null;
        const filters=action==="older"?page.filters:{query:input.query,kind:input.kind};
        if(![undefined,"recap","turn"].includes(filters.kind) ||
          typeof filters.query!=="string" || filters.query.length>160)return null;
        const args=action==="older"?{...filters,before:page.next,stamp:page.stamp}:filters;
        page=null;
        const r=await desk("review",args);
        if(r.state!=="on"||r.ok!==true||!await valid(r.stamp))return null;
        page={filters,items:r.items,stamp:r.stamp,next:r.next};
        expires=Date.now()+120000;
        return {items:r.items.map(({id,kind,question,summary})=>({id,kind,label:(summary||question).slice(0,80)})),more:Boolean(r.next)};
      }
      if(!page || !["remember","correct","forget","export"].includes(action))return null;
      const item=Number.isInteger(input.index)&&page.items[input.index];
      if(!item || item.id!==input.id || !await valid(page.stamp))return null;
      const args={stamp:page.stamp,id:item.id};
      if(action==="remember"||action==="correct"){
        if((action==="remember")!==(item.kind==="turn") || typeof input.summary!=="string" ||
           !input.summary.trim() || input.summary.length>160)return null;
        args.summary=input.summary.trim();
      }
      if(action==="forget"){
        const choice=await dialog.showMessageBox(win,{
          message:item.kind==="turn"?"Forget this exchange?":"Forget this kept note?",
          detail:(item.summary||item.question)+"\nOther entries and favorites will stay.",
          buttons:["Cancel","Forget this entry"],defaultId:0,cancelId:0,
        });
        if(choice.response!==1)return {cancelled:true};
      }
      if(!await valid(args.stamp))return null;
      const result=await desk(action,args);
      if(!active() || result.state!=="on")return null;
      if(!result.ok)return result.reason==="linked"?{linked:true}:null;
      if(action==="export")return await valid(args.stamp)?{record:result.record}:null;
      page=null;
      return {saved:true};
    } catch { page=null; return null; }
    finally { busy=false; }
  });
  win.loadFile(file).then(()=>{if(active())win.show();else stop();},stop);
  return win;
}
module.exports={open,close};
