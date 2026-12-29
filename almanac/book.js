"use strict";
const Almanac = (() => {
  const chapters = ["Today","Play","Companion","Journal"];
  const pages = ["Overview","Routine","Together","Toybox","Activities","World","Profile","Personality","Wardrobe","Timeline","Keepsakes","Search"];
  const shapes = {
    Today:'<path d="M2 12 12 3l10 9h-3v9h-5v-6h-4v6H5v-9Z"/>',
    Play:'<path d="M8 6q-4-1-6 8t6 2h8q8 7 6-2T16 6Z"/><path fill="none" stroke="var(--tab)" d="M5 11h5m-2.5-2.5v5m7-2h1m2-2h1"/>',
    Companion:'<ellipse cx="5" cy="9" rx="2.2" ry="3"/><ellipse cx="10" cy="5" rx="2" ry="3"/><ellipse cx="16" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="11" rx="2" ry="3"/><path d="M6 17Q12 6 18 17q3 6-5 3-10 2-7-3Z"/>',
    Journal:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14" fill="none" stroke-width="2.4"/>',
    star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    gear:'<path fill="none" stroke-width="3" d="M12 1v5m0 12v5M1 12h5m12 0h5M4 4l4 4m8 8 4 4M4 20l4-4m8-8 4-4"/><circle cx="12" cy="12" r="6.5" fill="none" stroke-width="3"/>',
    close:'<path stroke-width="3" d="m5 5 14 14m0-14L5 19"/>',
    check:'<path stroke-width="3" fill="none" d="m4 13 6 6L21 5"/>',
    music:'<path d="M9 17V6l11-3v12M9 9l11-3" fill="none" stroke-width="2.5"/><ellipse cx="6" cy="17" rx="3.4" ry="3"/><ellipse cx="17" cy="15" rx="3.4" ry="3"/>',
    talk:'<path d="M4 17Q-3 3 12 3t8 14q-4 4-11 2l-6 3Z"/>',
    watch:'<rect x="2" y="4" width="20" height="14" rx="2" fill="none" stroke-width="2.5"/><path d="m10 8 5 3-5 3ZM7 21h10"/>',
  };
  function icon(name) {
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="currentColor">'+shapes[name]+'</svg>';
  }
  function binding() {
    const leaf = 'M700 44 C680 6 592 13 517 13 H72 Q14 13 14 71 V719 Q14 777 76 777 H510 C600 777 660 758 700 792Z';
    const half = [4,3,2,1,0].map(i=>'<path d="'+leaf+'" transform="translate('+(-i*5)+' '+i*4+') skewX('+(i*0.05)+')" fill="'+(i?(i%2?'#f2d7bb':'#fff1d9'):'url(#paper)')+'" stroke="#c59878" stroke-width="2"/>').join("");
    return '<svg class="paper" aria-hidden="true" viewBox="-10 0 1420 820" preserveAspectRatio="none">'+
      '<defs><linearGradient id="paper"><stop stop-color="#f8e4c9"/><stop offset=".022" stop-color="#fff1df"/><stop offset=".89" stop-color="#fff2df"/><stop offset=".97" stop-color="#fbe8d0"/><stop offset="1" stop-color="#deb794"/></linearGradient>'+
      '<g id="leaf">'+half+'<path d="'+leaf+'" transform="translate(6 4) scale(.99 .989)" fill="none" stroke="#fffaf0" stroke-width="3"/></g></defs>'+
      '<use href="#leaf"/><use href="#leaf" transform="translate(1400) scale(-1 1)"/></svg>';
  }
  function tassel(){
    return '<svg aria-hidden="true" viewBox="0 0 36 72" preserveAspectRatio="none"><g fill="currentColor" stroke="#431537" stroke-width="1.6"><path d="M12 0h12v30H12Z"/><path d="M12 26Q5 37 2 64Q18 73 34 64Q31 39 24 26Z"/><rect x="9" y="20" width="18" height="10" rx="5"/></g><path d="M16 2v16m-1 16-4 29m9-28 2 30" stroke="#fff7" stroke-width="3"/><path d="M26 35l3 30" stroke="#40163855" stroke-width="3"/></svg>';
  }
  // Keep the backing shapes in the DOM so keyboard traversal survives a turn.
  function mount(root,turn) {
    root.innerHTML = '<div class="cover"></div><nav aria-label="Chapters"></nav><nav aria-label="Pages"></nav>'+
      binding()+'<div class="grain"></div><div class="spread"></div><div class="ribbon"></div><nav aria-label="Bookmarks"></nav>';
    const [tops,sides,tips]=root.querySelectorAll("nav");
    function button(parent,name,group,fn){
      const b=document.createElement("button");
      b.type="button"; b.title=name; b.setAttribute("aria-label",name);
      b.dataset.hue=group; b.onclick=fn; parent.append(b);
      return b;
    }
    const slots=[0,22,41,72,100];
    chapters.forEach((c,i)=>{
      const b=button(tops,c,i,()=>turn(c));
      b.className="chapter"; b.innerHTML=icon(c)+c;
      b.style.setProperty("--slot",slots[i]+"%");
      b.style.width=(slots[i+1]-slots[i]+(i===3?0:5))+"%";
      const t=button(tips,"Resume "+c,i,()=>turn(c));
      t.className="tip"; t.innerHTML=tassel();
      t.style.setProperty("--offset",(i-1.5)*36+"px");
    });
    pages.forEach((name,i)=>{
      const g=Math.floor(i/3);
      const b=button(sides,chapters[g]+" — "+name,g,()=>turn(name));
      b.className="page"; b.dataset.page=name;
      b.style.top=(i*100/12.25)+"%";
    });
    function flip(b,i,index,max) {
      const left=i<=index;
      b.dataset.side=left?"left":"right";
      b.style.zIndex=String(left?i+1:max-i);
      b.setAttribute("aria-pressed",String(i===index));
    }
    function draw(index) {
      const g=Math.floor(index/3);
      root.dataset.hue=g;
      [...tops.children].forEach((b,i)=>flip(b,i,g,4));
      [...sides.children].forEach((b,i)=>{
        flip(b,i,index,12);
        b.textContent=Math.floor(i/3)===g?pages[i]:"";
        if(i===index)b.insertAdjacentHTML("afterbegin",icon("check"));
      });
      [...tips.children].forEach((b,i)=>{
        b.classList.toggle("long",i===g);
        b.style.setProperty("--offset",(i-(g<0?1.5:g))*36+"px");
      });
      connect();
    }
    function connect(){
      const active=tops.querySelector('[aria-pressed="true"]');
      const host=root.querySelector(".ribbon");
      if(!active){ host.replaceChildren(); return; }
      const box=root.getBoundingClientRect(),tab=active.getBoundingClientRect();
      const x=tab.right-box.left-tab.width*.24, mid=box.width/2;
      const y=tab.bottom-box.top-9, bottom=box.height*.91;
      const end=root.querySelector(".long").getBoundingClientRect();
      const dx=end.x+end.width/2-box.left;
      const d='M'+x+' '+(y-5)+' q0 6 10 6 H'+(mid-16)+' Q'+mid+' '+y+' '+mid+' '+(y+20)+' V'+(bottom-15)+' C'+mid+' '+bottom+' '+dx+' '+(bottom-9)+' '+dx+' '+(end.y-box.y+7);
      host.innerHTML='<svg width="100%" height="100%"><g fill="none" stroke-linejoin="round"><path stroke="#451836" stroke-width="15" d="'+d+'"/><path stroke="var(--strong)" stroke-width="12" d="'+d+'"/><path stroke="#fff5" stroke-width="2" transform="translate(-3 -2)" d="'+d+'"/></g></svg>';
    }
    new ResizeObserver(connect).observe(root);
    root.addEventListener("keydown",e=>{
      const nav=e.target.closest("nav");
      if(!nav||!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      const items=[...nav.children].sort((a,b)=>nav===sides?0:a.offsetLeft-b.offsetLeft);
      const next=items.indexOf(e.target)+(e.key==="ArrowUp"||e.key==="ArrowLeft"?-1:1);
      e.preventDefault();
      items[e.key==="Home"?0:e.key==="End"?items.length-1:(next+items.length)%items.length].focus();
    });
    return draw;
  }
  return {mount,icon,chapters,pages,binding};
})();
