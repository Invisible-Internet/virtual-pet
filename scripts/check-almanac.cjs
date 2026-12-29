"use strict";
// Exercise the shipping main, preloads and renderer through the normal shell actions.
const { launchIsolatedProfile } = require("./launch-isolated-profile");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { setTimeout: wait } = require("node:timers/promises");
const scale = process.argv.find(s => s.startsWith("--force-device-scale-factor="));
if (!process.versions.electron) {
  launchIsolatedProfile({ spawnImpl(exe, args, opts) {
    opts.env.PET_DISABLE_EXTENSIONS = "1";
    return spawn(exe, [__filename, ...process.argv.slice(2)], opts);
  }}).then(r => { process.exitCode = r.exitCode; });
} else {
  const { app, BrowserWindow } = require("electron");
  assert.equal(process.env.PET_RUNTIME_PROFILE, "isolated");
  app.setAppPath(path.resolve(__dirname, ".."));
  const {Tray}=require("electron");
  let menu;
  const setMenu=Tray.prototype.setContextMenu;
  Tray.prototype.setContextMenu=function(value){menu=value;return setMenu.call(this,value);};
  require("../main");
  const folder = path.resolve(__dirname, "../out/almanac",scale || "after");
  fs.mkdirSync(folder, {recursive:true});
  const find = name => BrowserWindow.getAllWindows().find(w => w.webContents.getURL().endsWith("/"+name+".html"));
  async function until(fn, label) {
    for (let i=0;i<120;i++) { if(await fn())return; await wait(75); }
    throw Error("Timeout: "+label);
  }
  async function ready(name) {
    await until(()=>find(name) && !find(name).webContents.isLoading(), name);
    return find(name);
  }
  const pet = js=>find("index").webContents.executeJavaScript(js);
  const shell = id=>pet('window.petAPI.runShellAction('+JSON.stringify(id)+').then(r=>r.ok)');
  const book = js=>find("inventory").webContents.executeJavaScript(js);
  async function shot(name, w=find("inventory")) {
    await wait(330);
    const image = await w.webContents.capturePage();
    assert(!image.isEmpty());
    fs.writeFileSync(path.join(folder,name+".png"),image.toPNG());
    fs.writeFileSync(path.join(folder,name+"-small.png"),image.resize({width:Math.min(940,image.getSize().width)}).toPNG());
    console.log("Captured",name,image.getSize());
  }
  async function trial() {
    await app.whenReady();
    await ready("index");
    await until(()=>menu,"tray");
    const launch=menu.items.find(item=>item.label==="Companion Journal...");
    assert(launch?.enabled);
    launch.click();
    console.log("Opened through Companion Journal tray callback");
    await ready("inventory");
    await verify();
  }
  async function verify(){
    const w=find("inventory");
    const click=selector=>book("document.querySelector("+JSON.stringify(selector)+").click()");
    const go=name=>click("[data-page="+name+"]");
    const check=expr=>until(()=>book("Boolean("+expr+")"),expr);
    await check("document.querySelector('.front')");
    const viewport=await book("[innerWidth,innerHeight,devicePixelRatio]");
    console.log("Logical viewport",viewport);
    if(scale)assert.equal(viewport[2],Number(scale.split("=")[1]));
    const capture=async name=>{
      await wait(100);
      const issues=await book(`[...document.querySelectorAll('nav .chapter,nav .page')].filter(b=>{
        const r=b.getBoundingClientRect(),left=b.dataset.side==='left';
        const x=r.x+r.width*(b.classList.contains('page')?(left?.32:.68):.5);
        return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight||!b.contains(document.elementFromPoint(x,r.y+r.height*.5));
      }).map(b=>b.title)`);
      assert.deepEqual(issues,[],name);
      await shot(name);
    };
    await capture("title");
    await click(".front button");
    const names=await book("Almanac.pages");
    for(const [i,name] of names.entries()){
      await go(name);
      await check("document.querySelector('h1').textContent==="+JSON.stringify(name));
      const state=await book(`['.page','.chapter','.page[data-side=left]','.chapter[data-side=left]','.page:not(:empty)','nav [aria-pressed=true]','.long','.ribbon path'].map(s=>document.querySelectorAll(s).length)`);
      assert.deepEqual(state,[12,4,i+1,Math.floor(i/3)+1,3,2,1,3]);
      if(name==="Personality"){
        await check("setupPresets.children.length===4");
        await book("document.querySelector('.right .scroll').scrollTop=240");
        assert(await book("document.querySelector('.right .scroll').scrollTop>0 && !document.querySelector('.left .scroll').scrollTop"));
        await book("document.querySelector('.right .scroll').scrollTop=0");
      }
      if(!scale || [0,3,7,11].includes(i))await capture(name);
    }
    if(scale)return;
    for(const [width,height] of [[1920,1080],[760,540],[1024,640],[1280,800]]){
      w.setSize(width,height);
      await wait(160);
      console.log("Logical viewport",await book("[innerWidth,innerHeight,devicePixelRatio]"));
      await capture("search-"+width);
      await click("#front");await capture("title-"+width);
      await go("Search");
    }
    for(const name of ["Routine","World","Personality","Search"])await go(name);
    await click(".tip[data-hue='1']");
    assert.equal(await book("document.querySelector('h1').textContent"),"World");
    await click("#settings");
    await check("latestShellSettingsSnapshot && !shellSettingsLoading");
    await capture("settings");
    const setting='[data-shell-setting-key="dialog.alwaysShowBubble"]';
    const expected=await book(`(()=>{const e=document.querySelector('${setting}');e.value=e.value==="true"?"false":"true";e.dispatchEvent(new Event("change",{bubbles:true}));return e.value;})()`);
    await click("#save-settings");
    await check("!shellSettingsSaving && !shellSettingsDirty");
    await click(".actions button:nth-child(2)");
    await check("latestObservabilitySnapshot && !observabilityLoading");
    await capture("connections");
    await book("document.querySelector('.left details').open=true");
    await check("document.querySelector('[data-shell-setting-key=\"openclaw.enabled\"]')");
    await capture("plugins");
    await click(".actions button:last-child");await capture("data");
    await click(".left footer button");
    assert.equal(await book("document.querySelector('h1').textContent"),"World");
    await click("#draw-roam-zone");
    const zone=await ready("zone-selector");await shot("zone",zone);
    await zone.webContents.executeJavaScript("cancelButton.click()");
    await until(()=>!find("zone-selector"),"cancel zone");
    await go("Wardrobe");
    await click("#toggle-headphones");
    await check("latestShellState.wardrobe.hasHeadphones");
    await shot("equipped");
    await click("#toggle-headphones");await check("!latestShellState.wardrobe.hasHeadphones");
    await go("Toybox");
    await click("#place");
    const prop=await ready("prop-window");
    await shot("prop",prop);
    await prop.webContents.executeJavaScript("document.querySelector('#return-button').click()");
    await until(()=>!find("prop-window"),"return");
    await check("!latestShellState.inventory.hasPoolRing");
    w.focus();
    const point=await book("(()=>{const r=poolRingDragHandle.getBoundingClientRect();return {x:Math.floor(r.x+r.width/2),y:Math.floor(r.y+r.height/2)};})()");
    const mouse=type=>w.webContents.sendInputEvent({type,...point,button:"left",clickCount:1});
    await wait(250);mouse("mouseMove");mouse("mouseDown");await check("activePlacement");
    point.x+=45;mouse("mouseMove");await wait(120);mouse("mouseUp");
    await check("!activePlacement && latestShellState.inventory.hasPoolRing");
    await click("#remove-pool-ring");await check("!latestShellState.inventory.hasPoolRing");
    await book("document.querySelector('.page').focus()");
    function key(keyCode){
      for(const type of ["keyDown","keyUp"])w.webContents.sendInputEvent({type,keyCode});
    }
    key("Down");await check("document.activeElement.dataset.page==='Routine'");
    key("Space");await check("document.querySelector('h1').textContent==='Routine'");
    await go("Search");
    await click("#close-window");
    await until(()=>!find("inventory"),"close");
    await shell("open-inventory");await ready("inventory");
    await check("document.querySelector('h1')?.textContent==='Search'");
    for(const [i,name] of ["Routine","Toybox","Wardrobe","Search"].entries()){
      await click(".chapter[data-hue='"+i+"']");
      assert.equal(await book("document.querySelector('h1').textContent"),name);
    }
    await shell("open-settings");
    await check("latestShellSettingsSnapshot && !shellSettingsLoading");
    assert.equal(await book("document.querySelector('"+setting+"').value"),expected);
    await go("Together");
    await click(".left footer button");
    await until(()=>pet("dialogSurfaceOpen"),"chat");
    await pet("dialogInput.value='Hello';dialogForm.requestSubmit()");
    await until(()=>pet("!dialogSubmitPending && dialogHistory.some(x=>x.role==='pet')"),"offline reply");
    await wait(1400);
    await shot("chat",find("index"));
    await shell("open-inventory");await ready("inventory");await check("document.querySelector('h1')");
    await go("Search");await check("document.querySelector('.left .scroll button')");
    await shot("results");
    await book("document.querySelector('#search-chat').value='Hello';document.querySelector('#search-chat').dispatchEvent(new Event('input'))");
    assert(await book("document.querySelector('.right .scroll').textContent.includes('Hello')"));
    await go("Activities");
    await click(".left .scroll button:nth-child(3)");
    await click(".right footer button");
    await until(()=>pet("latestStateSnapshot.currentState==='Reading'"),"activity");
    await until(()=>!find("inventory"),"activity handoff");
    console.log("PASS navigation, size, keyboard, scroll, bookmark, settings, prop, wardrobe, zone cancel, chat, offline");
  }
  trial().then(()=>app.exit(0),err=>{console.error(err); app.exit(1);});
}
