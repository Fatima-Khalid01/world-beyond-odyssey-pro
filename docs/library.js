import * as THREE from "three";
import { createLibraryScene } from "./library-scene.js?v=1";
import { libraryShelves } from "./library-curriculum.js?v=1";
import { demos, readProgress, saveProgress, readingStageCount, finished, runDemo } from "./library-rules.js?v=1";

const escapeHTML = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let active=null;
let entryHandler=null;
export function setLibraryEntryHandler(handler){entryHandler=handler;}
export function openReadingLibrary(initial="python",host=null) {
  if(active)return;
  const previous=document.activeElement;
  const root=document.createElement("section");root.id="readingLibrary";
  root.setAttribute("aria-label","The World Beyond reading library");
  root.innerHTML=`
    <canvas class="rl-view" aria-label="Three-dimensional reading hall"></canvas>
    <header class="rl-header"><div class="rl-title"><span>THE WORLD BEYOND · LEARNING PATH</span><strong>Reading Library</strong><small class="rl-progress"></small></div>
    <nav><button data-directory>Directory</button><button data-exit>Return to game</button></nav></header>
    <div class="rl-center" aria-hidden="true"></div>
    <button class="rl-interact" hidden></button>
    <footer class="rl-controls">W A S D / arrows · Walk <b>·</b> Drag · Look <b>·</b> E · Read <b>·</b> M · Directory</footer>
    <div class="rl-touch" aria-label="Movement controls"><button data-move="forward">▲</button><div><button data-move="left">◀</button><button data-move="back">▼</button><button data-move="right">▶</button></div></div>
    <dialog class="rl-dialog" aria-labelledby="rl-heading"></dialog>`;
  if(host){
    root.classList.add("rl-hosted");root.querySelector("canvas").remove();
    root.querySelector("[data-exit]").textContent="Back to courtyard";
  }
  document.body.appendChild(root);document.body.classList.add("library-active");
  active=root;
  const canvas=host?.canvas||root.querySelector("canvas"), dialog=root.querySelector("dialog");
  const prompt=root.querySelector(".rl-interact"), status=root.querySelector(".rl-progress");
  let storage=null;
  try{storage=window.localStorage;}catch{/* Private browsing may block storage. */}
  let lang=initial==="go"?"go":"python", progress=readProgress(storage,libraryShelves);
  let world=null, renderer=host?.renderer||null, camera=host?.camera||new THREE.PerspectiveCamera(66,1,.08,110);
  const savedRenderer=host?{autoUpdate:renderer.shadowMap.autoUpdate,type:renderer.shadowMap.type,
    enabled:renderer.shadowMap.enabled,exposure:renderer.toneMappingExposure}:null;
  let x=0,z=18.7,yaw=0,pitch=-.035,keys={},drag=null,nearest=null,frame=0,last=0;
  let lessonIndex=0,stage=0,mode="world",storageOK=true,dirty=true,lastView="";
  const label=l=>l==="go"?"Go":"Python";
  function updateStatus(){
    const count=libraryShelves[lang].filter((s,i)=>finished(progress,lang,i,s)).length;
    status.textContent=label(lang)+" hall · "+count+" / "+libraryShelves[lang].length+" shelves read"+(storageOK?"":" · session only");
  }
  try{
    if(!renderer)renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    if(!host)renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  }catch(error){console.warn("Library WebGL unavailable",error);}
  function rebuild(){
    if(world){world.dispose();world=null;}
    if(renderer){
      try{world=createLibraryScene(lang,libraryShelves[lang]);}
      catch(error){console.error("Library scene could not be built",error);}
    }
    x=0;z=18.7;yaw=0;pitch=-.035;dirty=true;
    if(renderer)renderer.shadowMap.needsUpdate=true;
    updateStatus();
  }
  function resize(){
    const w=innerWidth,h=innerHeight;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();
    renderer?.setSize(w,h,false);dirty=true;
  }
  function persist(){
    storageOK=saveProgress(storage,progress);updateStatus();
  }
  function clearKeys(){keys={};drag=null;}
  function showDialog(html){
    clearKeys();dialog.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.querySelector("[data-close]")?.focus();
  }
  function closeDialog(){mode="world";if(dialog.open)dialog.close();clearKeys();}
  function header(kicker,title){
    return '<div class="rl-dialog-head"><div><div class="rl-kicker">'+escapeHTML(kicker)+'</div><h2 id="rl-heading">'+escapeHTML(title)+'</h2></div><button data-close aria-label="Close panel">×</button></div>';
  }
  function directory(){
    mode="directory";updateStatus();
    const cards=libraryShelves[lang].map((s,i)=>{
      const p=progress[lang][i]||0,total=readingStageCount(s);
      return '<button class="rl-card" data-shelf="'+i+'"><span class="rl-number">'+String(i+1).padStart(2,"0")+'</span><span><strong>'+escapeHTML(s.title)+'</strong><small>'+escapeHTML(s.skill)+' · '+(p>=total?"Read":p?Math.min(p,total)+" / "+total+" sections":"Begin reading")+'</small></span></button>';
    }).join("");
    showDialog(header("Library directory","Choose a shelf")+
      '<p>Har shelf pe pehle real-life example samjho, phir code ki lines aur live illustration dekho.</p>'+
      '<div class="rl-tabs"><button data-lang="python" aria-pressed="'+(lang==="python")+'">Python hall</button><button data-lang="go" aria-pressed="'+(lang==="go")+'">Go hall</button></div>'+
      '<div class="rl-grid">'+cards+'</div>');
  }
  function travel(i){
    lessonIndex=i;
    const station=world?.stations.find(s=>s.index===i);
    if(station){x=station.x;z=station.z;yaw=station.yaw;pitch=.12;}
    const shelf=libraryShelves[lang][i], saved=progress[lang][i]||0;
    stage=saved>=readingStageCount(shelf)?0:saved;
    lesson();
  }
  function lesson(){
    mode="lesson";
    const shelf=libraryShelves[lang][lessonIndex], total=readingStageCount(shelf);
    stage=Math.max(0,Math.min(stage,total-1));
    let content="",kind="";
    if(stage===0){
      kind="Real life";
      content='<div class="rl-kicker">01 · REAL-LIFE EXAMPLE</div><h3>'+escapeHTML(shelf.real)+'</h3>'+
        '<p class="rl-lead">'+escapeHTML(shelf.analogy)+'</p>'+
        '<div class="rl-bridge"><strong>Programming se connection</strong><p>'+escapeHTML(shelf.bridge)+'</p></div>';
    }else if(stage===1){
      kind="Code explained";
      content='<div class="rl-kicker">02 · CODE EXPLAINED</div><h3>Example ko line by line dekho</h3>'+
        '<p>'+escapeHTML(shelf.bridge)+'</p><pre><code>'+escapeHTML(shelf.code)+'</code></pre>'+
        '<ol class="rl-steps">'+shelf.steps.map(s=>'<li>'+escapeHTML(s)+'</li>').join("")+'</ol>';
    }else if(stage===2){
      kind="Explore example";
      content='<div class="rl-kicker">03 · EXPLORE THE EXAMPLE</div><h3>Values badal kar dekho</h3>'+
        '<p>Yeh guided illustration hai. Values badalne se example ka result aur uski wajah foran nazar aati hai.</p><div class="rl-demo"></div>';
    }else{
      kind="Concept notes";
      const slide=shelf.slides[stage-3];
      content='<div class="rl-kicker">CONCEPT NOTES · '+(stage-2)+' / '+shelf.slides.length+'</div>'+
        '<h3>'+escapeHTML(slide.title)+'</h3><p class="rl-lead">'+escapeHTML(slide.explain)+'</p>'+
        '<pre><code>'+escapeHTML(slide.code)+'</code></pre>'+
        '<div class="rl-bridge"><strong>Yaad rakho</strong><p>'+escapeHTML(slide.takeaway)+'</p></div>';
    }
    const pct=Math.round((stage+1)/total*100);
    showDialog(header(label(lang)+" · Shelf "+(lessonIndex+1)+" · "+kind,shelf.title)+
      '<div class="rl-reading-progress"><i style="width:'+pct+'%"></i></div>'+
      '<div class="rl-content">'+content+'</div>'+
      '<div class="rl-footer"><button data-directory>Directory</button><button data-prev '+(stage===0?"disabled":"")+'>← Previous</button>'+
      '<button class="rl-primary" data-next>'+(stage===total-1?"Finish reading":"Next explanation →")+'</button></div>');
    if(stage===2)renderDemo();
  }
  function renderDemo(){
    const target=dialog.querySelector(".rl-demo"), demo=demos[lang][lessonIndex];
    target.innerHTML=demo.fields.map((f,i)=>'<label>'+escapeHTML(f.label)+
      '<input data-value="'+i+'" type="'+f.type+'" '+(f.type==="number"?'min="'+f.min+'" max="'+f.max+'" step="1"':'maxlength="60"')+
      ' value="'+escapeHTML(f.value)+'"></label>').join("")+'<div class="rl-result" aria-live="polite"></div>';
    const inputs=[...target.querySelectorAll("input")], result=target.querySelector(".rl-result");
    const update=()=>{
      const trace=runDemo(lang,lessonIndex,inputs.map(i=>i.value));
      result.replaceChildren(...trace.map((s,i)=>{const p=document.createElement("p");p.textContent=(i+1)+". "+s;return p;}));
    };
    inputs.forEach(i=>i.addEventListener("input",update));update();
  }
  function next(){
    const shelf=libraryShelves[lang][lessonIndex], total=readingStageCount(shelf);
    progress[lang][lessonIndex]=Math.max(progress[lang][lessonIndex]||0,stage+1);persist();
    if(stage>=total-1){directory();return;}
    stage++;lesson();
  }
  function exit(){
    cancelAnimationFrame(frame);clearKeys();
    window.removeEventListener("keydown",down,true);window.removeEventListener("keyup",up,true);
    window.removeEventListener("blur",clearKeys);window.removeEventListener("resize",resize);
    if(dialog.open)dialog.close();
    canvas.removeEventListener("pointerdown",pointerDown,true);
    canvas.removeEventListener("pointermove",pointerMove,true);
    for(const event of ["pointerup","pointercancel","lostpointercapture"])
      canvas.removeEventListener(event,pointerEnd,true);
    world?.dispose();
    if(host){
      renderer.shadowMap.autoUpdate=savedRenderer.autoUpdate;
      renderer.shadowMap.type=savedRenderer.type;renderer.shadowMap.enabled=savedRenderer.enabled;
      renderer.shadowMap.needsUpdate=true;renderer.toneMappingExposure=savedRenderer.exposure;
    }else{renderer?.dispose();renderer?.forceContextLoss();}
    root.remove();document.body.classList.remove("library-active");active=null;
    host?.onExit?.();
    previous?.focus?.();
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b||b.disabled)return;
    if(b.hasAttribute("data-exit"))exit();
    else if(b.hasAttribute("data-close"))closeDialog();
    else if(b.hasAttribute("data-directory"))directory();
    else if(b.dataset.lang){lang=b.dataset.lang;rebuild();directory();}
    else if(b.dataset.shelf!==undefined)travel(Number(b.dataset.shelf));
    else if(b.hasAttribute("data-prev")){stage=Math.max(0,stage-1);lesson();}
    else if(b.hasAttribute("data-next"))next();
    else if(b===prompt&&nearest)travel(nearest.index);
  });
  dialog.addEventListener("cancel",()=>{mode="world";clearKeys();});
  function down(e){
    // Keep the underlying game from receiving movement or Escape while the library is open.
    e.stopImmediatePropagation();
    if(dialog.open){return;}
    if(e.code==="Escape"){e.preventDefault();exit();return;}
    if(e.code==="KeyM"){e.preventDefault();directory();return;}
    if(e.code==="KeyE"&&nearest){e.preventDefault();travel(nearest.index);return;}
    if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){
      e.preventDefault();keys[e.code]=true;
    }
  }
  function up(e){e.stopImmediatePropagation();delete keys[e.code];}
  window.addEventListener("keydown",down,true);window.addEventListener("keyup",up,true);
  window.addEventListener("blur",clearKeys);window.addEventListener("resize",resize);
  function pointerDown(e){
    if(host)e.stopImmediatePropagation();
    if(dialog.open)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
  }
  function pointerMove(e){
    if(host)e.stopImmediatePropagation();
    if(!drag||drag.id!==e.pointerId)return;
    yaw-=(e.clientX-drag.x)*.0035;pitch=Math.max(-1.2,Math.min(1.2,pitch-(e.clientY-drag.y)*.0035));
    drag.x=e.clientX;drag.y=e.clientY;
  }
  function pointerEnd(e){if(host)e.stopImmediatePropagation();drag=null;}
  canvas.addEventListener("pointerdown",pointerDown,true);
  canvas.addEventListener("pointermove",pointerMove,true);
  for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,pointerEnd,true);
  const touchMap={forward:"KeyW",back:"KeyS",left:"KeyA",right:"KeyD"};
  root.querySelectorAll("[data-move]").forEach(b=>{
    b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[touchMap[b.dataset.move]]=true;});
    for(const event of ["pointerup","pointercancel","lostpointercapture"])
      b.addEventListener(event,()=>delete keys[touchMap[b.dataset.move]]);
  });
  function animate(t){
    if(!active)return;
    const dt=Math.min(.05,(t-(last||t))/1000);last=t;
    if(!dialog.open&&world){
      let f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown));
      let r=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
      const len=Math.hypot(f,r)||1;f/=len;r/=len;
      const nx=x+(-Math.sin(yaw)*f+Math.cos(yaw)*r)*4.3*dt;
      const nz=z+(-Math.cos(yaw)*f-Math.sin(yaw)*r)*4.3*dt;
      if(!world.blocked(nx,z))x=nx;
      if(!world.blocked(x,nz))z=nz;
      nearest=world.nearest(x,z);
    }else nearest=null;
    prompt.hidden=!nearest||dialog.open;
    if(nearest)prompt.textContent="E · Read "+libraryShelves[lang][nearest.index].title;
    const view=[x,z,yaw,pitch].join(",");
    if(world&&renderer&&(dirty||view!==lastView)){
      camera.position.set(x,1.67,z);camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0);
      renderer.render(world.scene,camera);lastView=view;dirty=false;
    }
    frame=requestAnimationFrame(animate);
  }
  rebuild();resize();frame=requestAnimationFrame(animate);
  root.querySelector("[data-directory]").focus();
  if(!world)directory();
}

// Entry points are also available from each language's existing Learning Path.
document.addEventListener("click",e=>{
  const button=e.target.closest("[data-open-library]");
  if(button){
    if(entryHandler)entryHandler(button.dataset.openLibrary);
    else openReadingLibrary(button.dataset.openLibrary);
  }
});
