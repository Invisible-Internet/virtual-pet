"use strict";
(async () => {
  const {chapters,pages,icon,mount}=Almanac;
  const $=s=>document.querySelector(s);
  const root=$("#book"), shelf=$("#shelf"), api=window.inventoryAPI;
  const draw=mount(root,turn), spread=$(".spread");
  const key="companion-journal.v1";
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const chapterOf=p=>chapters[Math.floor(pages.indexOf(p)/3)];
  const marks=Object.fromEntries(chapters.map((c,i)=>[c,chapterOf(saved[c])===c?saved[c]:pages[i*3]]));
  let page=pages.includes(saved.last)?saved.last:"Title", utility="", version=0;
  const controls=[...shelf.children,setupApplyButton,setupResult,personalityReset,$("#setup-personality")];
  // The Setup fields stay mounted between visits, including unsaved changes.
  const scrolls=new Map();
  let pendingTab=getActiveTab();
  let left,right,visible,selection="WatchMode";
  const activities={WatchMode:"Watch together",MusicChill:"Listen to music",Reading:"Read together",MusicDance:"Dance"};
  const art=(name,alt)=>'<img class="art" src="almanac/'+name+'.png" alt="'+alt+'">';
  const reading='<div class="reader" role="img" aria-label="Prim reading her starry book beside a mug of tea"></div>';
  const clean=value=>escapeHtml(String(value??""));
  function action(parent,text,fn,symbol="",primary=false) {
    const b=document.createElement("button");
    if(symbol)b.innerHTML=icon(symbol);
    b.append(text); b.classList.toggle("primary",primary); b.onclick=fn;
    parent.append(b); return b;
  }
  function leaf(side,title) {
    const host=document.createElement("section"),tag=side==="left"?"h1":"h2";
    host.className="leaf "+side;
    host.innerHTML='<header><span>'+icon(utility?"gear":chapterOf(page))+(utility?"Settings":chapterOf(page))+'</span><'+tag+' tabindex="-1">'+clean(title)+'</'+tag+'></header><div class="scroll" tabindex="0" aria-label="'+clean(title)+'"></div><footer></footer>';
    spread.append(host);
    return {body:host.children[1],foot:host.lastChild,title:host.querySelector(tag)};
  }
  function turn(name){
    if(chapters.includes(name))name=marks[name];
    if(name!=="Title"&&!pages.includes(name))return;
    page=name; utility="";
    if(name!=="Title"){
      marks[chapterOf(name)]=name;
      saved={...marks,last:name};
      try{localStorage.setItem(key,JSON.stringify(saved));}catch{}
    }
    show();
  }
  function settings(tab="General"){utility=tab;show();}
  function open(tab){
    if(tab==="setup")turn("Profile");
    else if(tab==="status")settings("Connections");
    else if(tab==="settings")settings();
    else turn(page);
  }
  function talk(){
    api.runShellAction("open-chat").then(r=>{
      if(r.ok)closeButton.click();
      else setStatus("Chat could not open.","warning");
    });
  }
  function update(){
    const ring=latestShellState.inventory.hasPoolRing;
    if($("#place"))$("#place").disabled=ring||Boolean(activePlacement);
    poolRingDragHandle.setAttribute("aria-pressed",String(ring));
    if($(".doll"))$(".doll").classList.toggle("wearing",latestShellState.wardrobe.hasHeadphones);
    if($("#save-settings"))$("#save-settings").disabled=!shellSettingsDirty||shellSettingsLoading||shellSettingsSaving;
    if($("#now")){
      const semantic=latestShellState.coreDay?.semantic;
      $("#now").textContent=semantic?.activityLabel||$("#now").dataset.fallback||"Getting ready";
      if($("#next"))$("#next").textContent=semantic?.routineLabel||"Free time";
    }
  }
  function show(){
    const token=++version;
    if(visible&&left)scrolls.set(visible,[left.body.scrollTop,right.body.scrollTop]);
    for(const item of controls)shelf.append(item);
    spread.replaceChildren();
    setStatus("");
    const index=pages.indexOf(page);
    draw(index);
    visible=utility||page;
    const target=utility==="Connections"?"status":utility==="General"?"settings":
      !utility&&["Profile","Personality"].includes(page)?"setup":"inventory";
    if(pendingTab!==target||getActiveTab()!==target){pendingTab=target;void switchTab(target);}
    spread.classList.toggle("endpaper",!!utility);
    $("#settings").setAttribute("aria-pressed",String(!!utility));
    if(visible==="Title"){
      left=right=null;
      spread.innerHTML='<section class="front"><img src="almanac/emblem.svg" alt=""><h1 tabindex="-1">Companion<br>Journal</h1><div class="star">'+icon("star")+'</div></section>'+
        '<section class="front"><h2>A little adventure every day</h2>'+reading+'</section>';
      action(spread.lastChild,"Open journal",()=>turn(saved.last||"Overview"),"Journal",true);
      $("h1").focus();return;
    }
    const titles={Overview:"A little adventure",Routine:"On the clock",Together:"Side by side",Toybox:"Pool ring",Activities:"Play together",World:"Roaming",Profile:"Your companion",Personality:"Make it yours",Wardrobe:"Headphones",Timeline:"Our conversations",Keepsakes:"Kept memories",Search:"Find a memory",General:"Preferences",Connections:"Details",Data:"Private history"};
    left=leaf("left",visible);right=leaf("right",titles[visible]);
    const a=left.body,b=right.body;
    if(utility){
      a.innerHTML='<div class="actions"></div>';
      for(const name of ["General","Connections","Data"]){
        const btn=action(a.firstChild,name,()=>settings(name));
        btn.setAttribute("aria-pressed",String(utility===name));
      }
      action(left.foot,"Back to book",()=>turn(page),"Journal");
      shellSettingsEditor.dataset.group=utility;
      renderShellSettingsEditor();
      if(!latestShellSettingsSnapshot&&!shellSettingsLoading&&utility!=="General")void refreshShellSettingsSnapshot();
      action(right.foot,"Save settings",applyShellSettings,"check",true).id="save-settings";
      if(utility==="General"){
        a.append($("#world"));
        a.insertAdjacentHTML("beforeend","<h3>Help</h3>");
        a.append(hoverHintText);
        b.append(shellSettingsEditor);

      }else if(utility==="Connections"){
        const controls=document.createElement("details");
        controls.innerHTML="<summary>Plugin and media preferences</summary>";
        controls.append(shellSettingsEditor);a.append(controls,$("#diagnostics"));b.append(observabilityDetailContainer);
      }else{
        a.insertAdjacentHTML("beforeend","<h3>Local files</h3><p>Your profile and favorites are saved in the current game workspace. Private conversations stay with the desktop host.</p>");
        a.append(shellSettingsEditor);
        action(a,"Inspect file status",()=>settings("Connections"));
        b.innerHTML=reading+"<p>Open Talk → Memory to manage history, spoken recall and Hermes Desktop. Private review shows one selected record at a time for export preview. No files leave your computer.</p>";
        action(right.foot,"Review memories",()=>turn("Timeline"),"Journal",true);
      }
    }else if(index<3||page==="Activities"){
      a.innerHTML=art("today-art","Prim holding a warm drink")+'<h3 id="now"></h3><p id="next"></p>';
      if(page==="Routine"){
        a.innerHTML='<p>The core day schedule</p><ol class="routine"></ol>';
        b.innerHTML=art("today-art","Prim relaxing")+'<h3 id="now"></h3><p id="next"></p>';
        action(right.foot,"Talk",talk,"talk",true);
      }else{
        if(page==="Overview"){
          action(left.foot,"Talk",talk,"talk",true);
          b.innerHTML="<h3>Spend time together</h3>";
          for(const id of ["WatchMode","MusicChill"]){
            action(b,activities[id],()=>{selection=id;turn("Together");},id==="WatchMode"?"watch":"music");
          }
          b.insertAdjacentHTML("beforeend",'<h3>Next in the routine</h3><p id="schedule">Free time</p>');
          action(right.foot,"View routine",()=>turn("Routine"),"Today");
        }else{
          a.innerHTML="";
          for(const [id,title] of Object.entries(activities)){
            const btn=action(a,title,()=>{selection=id;show();},id==="WatchMode"?"watch":id==="Reading"?"Journal":"music");
            btn.setAttribute("aria-pressed",String(selection===id));
          }
          b.innerHTML=(selection==="Reading"?reading:art("today-art","Prim at rest"))+"<p>Join in for 30 seconds. You control playback in your own media player.</p>";
          right.title.textContent=activities[selection];
          action(left.foot,"Talk",talk,"talk");
          action(right.foot,"Start activity",async()=>{
            const r=await api.activity(selection);
            if(r?.snapshot?.currentState===selection)closeButton.click();
            else setStatus("Busy right now. Try again when your companion is free.","warning");
          },"Play",true);
        }
      }
      api.today().then(info=>{
        if(token!==version||!info)return;
        if($("#now"))$("#now").dataset.fallback=info.state.replace(/([a-z])([A-Z])/g,"$1 $2");
        if($(".routine"))for(const label of info.routines){
          const li=document.createElement("li"); li.textContent=label;$(".routine").append(li);
        }
        const anchor=latestShellState.coreDay?.anchorNumber;
        if($("#schedule"))$("#schedule").textContent=anchor?info.routines[anchor]||"Rest":"No scheduled activity is running.";
        update();
      });
    }else if(page==="Toybox"){
      a.innerHTML='<div class="toys"></div><p>Drag the ring onto your desktop, or choose Place.</p>';
      a.firstChild.append(poolRingDragHandle);
      b.innerHTML=art("pool-art","Prim splashing in the pool")+'<p>A splash of summer for your desktop.</p>';
      action(right.foot,"Place on desktop",()=>runShellAction("toggle-pool-ring","Pool ring placed.","Could not place the ring."),"watch",true).id="place";
      right.foot.append(poolRingRemoveButton);
    }else if(page==="World"){
      a.append($("#world"));b.innerHTML=art("today-art","Prim on a cushion")+"<p>Choose the entire desktop or draw a smaller area. Press Escape while drawing to keep your previous zone.</p>";
    }else if(page==="Wardrobe"){
      a.innerHTML='<div class="doll">'+art("today-art","Prim with the current accessory")+'<img class="phones" src="almanac/headphones.svg" alt="Headphones equipped"></div>';
      b.innerHTML='<img class="art" src="almanac/headphones.svg" alt=""><p>Equip or stow the headphones on your desktop companion.</p>';
      right.foot.append(headphonesToggle);
    }else if(page==="Profile"||page==="Personality"){
      if(page==="Profile"){
        a.append($("#form-1"));
        const details=document.createElement("details");
        details.innerHTML="<summary>Files and preview</summary>";
        details.append($("#form-0"),$("#form-4"));a.append(details);
        b.append($("#form-3"));
      }else{
        a.append($("#form-2"));b.append($("#setup-personality"));
        left.foot.append(personalityReset);
      }
      right.foot.append(setupResult);
      right.foot.append(setupApplyButton);
    }else{
      sessionJournal(a,b,token);
    }
    update();
    left.title.focus({preventScroll:true});
    const pos=scrolls.get(visible)||[0,0];
    a.scrollTop=pos[0];b.scrollTop=pos[1];
  }
  async function sessionJournal(a,b,token){
    const [entries,info]=await Promise.all([api.history(),api.today()]);
    if(token!==version)return;
    const query=document.createElement("input");
    if(page==="Search"){
      const label=document.createElement("label");label.textContent="Find a memory";label.htmlFor="search-chat";a.append(label);query.id="search-chat";
      query.type="search";query.placeholder="Search this chat";query.setAttribute("aria-label","Find a memory");
      a.append(query);
    }
    const rows=document.createElement("div"); a.append(rows);
    function list(){
      rows.replaceChildren();
      const matches=page==="Keepsakes"?[]:entries.filter(e=>e.text?.toLowerCase().includes(query.value.toLowerCase())).reverse();
      function pick(item){
        for(const [i,btn] of [...rows.children].entries())btn.setAttribute("aria-pressed",String(matches[i]===item));
        right.title.textContent=item?(item.role==="user"?"You":"Companion"):"Private journal";
        b.innerHTML=reading;
        const p=document.createElement("p");
        p.textContent=item?item.text:info.linked?"Review protected conversations from the Prim tray.":"Private entries stay in Talk. Open Memory there to keep, correct or forget a note.";
        b.append(p);
      }
      for(const item of matches){
        const line=action(rows,"",()=>pick(item),"Journal");
        const copy=document.createElement("span");
        copy.textContent=item.text.slice(0,70);
        const time=document.createElement("small");
        time.textContent=(item.role==="user"?"You":"Companion")+" · "+new Date(item.ts).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
        copy.append(time);line.append(copy);line.className="entry";
        line.title=new Date(item.ts).toLocaleString()+" · This session";
      }
      if(!matches.length)rows.textContent=page==="Keepsakes"?"Kept notes live in the protected desktop journal.":query.value?"No matches in this chat.":"Your conversation will appear here after you talk.";
      pick(matches[0]);
    }
    query.oninput=list;list();
    if(page!=="Keepsakes")action(left.foot,"Talk",talk,"talk");
    if(info.linked) action(right.foot,"Open private journal",async()=>{
      if(!await api.review(page))setStatus("Open Talk, then Memory, to review private entries.","warning");
    },"Journal",true);
  }
  poolRingDragHandle.addEventListener("click",e=>{
    if(e.detail===0&&!activePlacement)$("#place")?.click();
  });
  $("#front").innerHTML=icon("Journal");$("#front").onclick=()=>turn("Title");
  $("#settings").innerHTML=icon("gear");$("#settings").onclick=()=>utility?turn(page):settings();
  closeButton.innerHTML=icon("close");
  document.addEventListener("shell-render",update);
  shellSettingsEditor.addEventListener("input",update);
  shellSettingsEditor.addEventListener("change",update);
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&utility&&!activePlacement){e.preventDefault();turn(page);}
  });
  setInterval(async()=>{
    if(document.hidden||!$("#now"))return;
    const token=version;
    const info=await api.today();
    if(token===version&&info&&$("#now")){
      $("#now").dataset.fallback=info.state.replace(/([a-z])([A-Z])/g,"$1 $2");
      update();
    }
  },2500);
  await initialize();
  pendingTab=getActiveTab();
  api.onOpen(open);
  open(getActiveTab());
})();
