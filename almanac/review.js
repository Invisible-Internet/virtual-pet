"use strict";
(async()=>{
  const $=s=>document.querySelector(s);
  const {request}=window.reader;
  const entries=$("#entries"),detail=$("#detail"),foot=$(".right footer"),status=$("[role=status]");
  let page=await request("view"),busy=false;
  $(".cover").insertAdjacentHTML("afterend",Almanac.binding());
  function button(parent,label,fn){
    const b=document.createElement("button");b.textContent=label;b.onclick=fn;
    parent.append(b);return b;
  }
  function line(parent,text){
    const p=document.createElement("p");p.textContent=text;parent.append(p);
  }
  function clear(){
    entries.replaceChildren();detail.replaceChildren();foot.replaceChildren();
    $("h2").textContent="Your journal";$("#older").hidden=true;status.textContent="";
  }
  function filters(){
    $("h1").textContent=page;$("form").hidden=page!=="Search";
    $("#filters").replaceChildren();
    for(const name of ["Timeline","Keepsakes","Search"]){
      const b=button($("#filters"),name,()=>{
        if(busy)return;
        page=name;$("input").value="";filters();load();
      });
      b.setAttribute("aria-pressed",String(name===page));
    }
  }
  const date=t=>new Date(t*1000).toLocaleString();
  async function select(row,index){
    if(busy)return;
    busy=true;
    detail.replaceChildren();foot.replaceChildren();
    const result=await request("export",{id:row.id,index}).catch(()=>null);
    busy=false;
    const item=result?.record;
    if(!item||item.id!==row.id)return refused();
    [...entries.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
    detail.replaceChildren();foot.replaceChildren();
    const note=item.kind==="recap";
    $("h2").textContent=note?"Kept note":"Conversation";
    line(detail,date(item.at)+" · "+(note?(item.origin?"From "+item.origin.source+" · "+date(item.origin.at):"Manual recap"):item.source));
    if(note){
      line(detail,item.summary);
      if(item.editedAt)line(detail,"Corrected "+date(item.editedAt));
    }else{
      line(detail,"You — "+item.question);line(detail,"Prim — "+item.reply);
    }
    const label=document.createElement("label");
    label.textContent=note?"Correct the note":"Keep a note about this exchange";
    const field=document.createElement("textarea");field.maxLength=160;field.autocomplete="off";
    field.value=item.summary||"";label.append(field);detail.append(label);
    line(detail,note?"Only this note changes.":"Original words expire after 30 days. Your own note keeps a reference to the source.");
    async function write(action){
      if(busy)return;
      if(action!=="forget"&&action!=="export"&&!field.value.trim()){field.focus();return;}
      busy=true;
      const result=await request(action,{id:item.id,index,summary:field.value}).catch(()=>null);
      busy=false;
      if(!result)return refused();
      if(result.linked||result.cancelled){clear();status.textContent=result.linked?
        "A kept note links to this exchange. Review it separately in Keepsakes. Nothing was removed.":"Cancelled. Nothing was removed.";return;}
      if(result.record){
        detail.replaceChildren();foot.replaceChildren();$("h2").textContent="Export preview";
        line(detail,"Selected record only. Nothing was written or copied.");
        const pre=document.createElement("pre");pre.textContent=JSON.stringify(result.record,null,2);detail.append(pre);
        return;
      }
      if(action==="remember"){page="Keepsakes";filters();}
      await load();
    }
    button(foot,note?"Correct":"Keep",()=>write(note?"correct":"remember")).className="primary";
    button(foot,"Preview export",()=>write("export"));
    button(foot,"Forget",()=>write("forget"));
    detail.scrollTop=0;
  }
  function refused(){
    clear();$("input").value="";
    status.textContent="History is unavailable or changed. Check Memory in Talk, then refresh.";
  }
  async function load(older=false){
    if(busy)return;
    busy=true;clear();status.textContent="Checking private history…";
    const r=await request(older?"older":"review",{query:$("input").value,kind:page==="Keepsakes"?"recap":undefined}).catch(()=>null);
    busy=false;
    if(!r)return refused();
    $("#read").textContent="Refresh";
    status.textContent=r.items.length?"":r.more?"No match in this group. Try older entries.":"No entries found.";
    r.items.forEach((item,i)=>{
      const b=button(entries,item.label,()=>select(item,i));
      b.insertAdjacentHTML("afterbegin",Almanac.icon(item.kind==="recap"?"star":"Journal"));
    });
    $("#older").hidden=!r.more;
    if(r.items.length)select(r.items[0],0);
  }
  $("h1").textContent=page;
  $("#read").onclick=()=>{filters();load();};
  $("#older").onclick=()=>load(true);
  $("form").onsubmit=e=>{e.preventDefault();load();};
  document.onkeydown=e=>{if(e.key==="Escape")window.close();};
})();
