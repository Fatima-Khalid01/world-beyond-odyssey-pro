import * as T from "three";
import {makePalette} from "./mountain-graphics.js";
import {createMountainWorld,terrainHeight,nearGate,outsideBlocked} from "./mountain-world.js";
import {createReadingHall,hallBlocked} from "./mountain-hall.js";
import {volumes} from "./mountain-volumes.js";
import {exampleFields,exampleValue,exampleCode,exampleTrace,noteLine} from "./mountain-examples.js";
import {lineTerms} from "./mountain-glossary.js";

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const art={steps:["☕","→","▤"],output:["▤","→","▣"],box:["▣","→","▤"],types:["Aa","→","12"],
 math:["3","×","3"],input:["?","→","▤"],branch:["◇","→","✓"],loop:["↻","→","▤"],
 text:["Aa","→","AA"],list:["▤","→","＋"],map:["⌕","→","▣"],function:["▣","→","ƒ"],
 file:["▤","→","▣"]};
const params=new URLSearchParams(location.search);
const requestedLanguage=["python","go"].includes(params.get("language"))?params.get("language"):null;
const keys=new Set(),camera=new T.PerspectiveCamera(65,1,.09,245),ray=new T.Raycaster();
let renderer,palette,world,hall=null,mode="outside",lang=requestedLanguage||"python",panelType="",volumeIndex=0,stage=0,lineIndex=0;
let x=0,z=23,yaw=0,pitch=-.015,drag=null,nearest=null,last=performance.now(),example="",hudKey="",progress={python:[],go:[]};
try{const saved=JSON.parse(localStorage.getItem("mountain-reading-v1")||"null");
 if(saved)for(const l of ["python","go"])if(Array.isArray(saved[l]))progress[l]=saved[l].filter(n=>Number.isInteger(n)&&n>=0&&n<volumes[l].length);
}catch{}
function save(){try{localStorage.setItem("mountain-reading-v1",JSON.stringify(progress));}catch{}}
function openPanel(type,kicker,html){
  keys.clear();panelType=type;$("panelKicker").textContent=kicker;$("panelBody").innerHTML=html;
  if(!$("panel").open)$("panel").showModal();$("panel").scrollTop=0;
}
function closePanel(){if($("panel").open)$("panel").close();panelType="";keys.clear();}
$("close").onclick=closePanel;
$("panel").addEventListener("close",()=>{panelType="";keys.clear();});
function languagePicker(){
  openPanel("language","READING COLLECTIONS",`<h2 id="panelTitle">Choose your language</h2>
    <p class="panel-copy">Dono collections bilkul shuru se hain. Pehle roz ki misaal, phir code aur uski har line samjhein.</p>
    <div class="cards">
      <button class="lang-card" data-lang="python"><img src="./python-guide.svg" alt="Blue and gold python illustration"><strong>Python</strong><span>Readable code, variables, loops, functions and more.</span><span>${volumes.python.length} reading volumes →</span></button>
      <button class="lang-card" data-lang="go"><img src="./go-guide.svg" alt="Go gopher illustration"><strong>Go</strong><span>From your first program to structs and goroutines.</span><span>${volumes.go.length} reading volumes →</span></button>
    </div>`);
}
function resetPosition(){
  x=0;z=mode==="outside"?23:27;yaw=0;pitch=mode==="outside"?-.015:0;nearest=null;keys.clear();hudKey="";
}
function releaseHall(){
  if(!hall)return;
  const shared=new Set(Object.values(palette)),seen=new Set();
  for(const m of Object.values(palette))if(m?.isMaterial)for(const v of Object.values(m))if(v?.isTexture)shared.add(v);
  hall.scene.traverse(o=>{
    if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose();}
    for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){
      if(shared.has(m)||seen.has(m))continue;seen.add(m);
      for(const v of Object.values(m))if(v?.isTexture&&!shared.has(v)&&!seen.has(v)){seen.add(v);v.dispose();}
      m.dispose();
    }
    if(o.shadow?.map)o.shadow.map.dispose();
  });
  hall=null;
}
function enterHall(l=lang){
  releaseHall();lang=l;mode="hall";hall=createReadingHall(lang,volumes[lang],palette);
  resetPosition();closePanel();renderer.shadowMap.needsUpdate=true;updateHUD();
}
function goOutside(){
  mode="outside";releaseHall();resetPosition();closePanel();renderer.shadowMap.needsUpdate=true;updateHUD();
}
$("outside").onclick=goOutside;
$("backWorlds").onclick=()=>location.assign("./index.html");
$("language").onclick=languagePicker;
function directory(){
  const list=volumes[lang].map((v,i)=>`<button data-volume="${i}"><span class="num">${progress[lang].includes(i)?"✓":String(i+1).padStart(2,"0")}</span>${esc(v.title)}</button>`).join("");
  openPanel("directory",lang.toUpperCase()+" · READING PATH",`<h2 id="panelTitle">${lang==="python"?"Python":"Go"} reading path</h2>
    <p class="panel-copy">Har volume mein real-life example, code ki line-by-line explanation aur guided exploration hai. Apni speed se parhein.</p>
    <div class="directory-list">${list}</div><div class="panel-actions"><button data-do="languages">Choose language</button></div>`);
}
$("directory").onclick=directory;
const stageNames=["Story","Code lines","Explore","Recap"];
function lineHelp(line){
  const s=line.trim();
  if(!s)return "Khali line code ke sections ko alag karke parhna asaan banati hai.";
  if(s==="}"||s==="{")return "Curly brace Go ke code block ki boundary batati hai.";
  if(s.startsWith("import"))return "import doosre module ya package ke tools is program mein lata hai.";
  if(s.includes("func main"))return "main function se Go program chalna shuru hota hai.";
  if(s.startsWith("package"))return "Go file ka package batata hai.";
  if(s.startsWith("return"))return "return result ko function call karne wali jagah bhejta hai.";
  if(s.includes(":=")||s.includes(" = "))return "Right side ki value left side ke naam mein store hoti hai.";
  if(s.includes("print")||s.includes("Println"))return "Yeh instruction values ko output par dikhati hai.";
  if(s.startsWith("if ")||s.startsWith("else"))return "Yeh condition ke mutabiq code ka raasta chunti hai.";
  if(s.startsWith("def ")||s.startsWith("func "))return "Yeh reusable function define karta hai.";
  return "Is line ka kaam upar aur neeche ki instructions ke saath mil kar program ka result banana hai.";
}
function showVolume(i,st=0){
  volumeIndex=i;stage=st;lineIndex=0;
  const v=volumes[lang][i],fields=exampleFields(v.kind);example=fields?.value??"";
  if(st===1)lineIndex=Math.max(0,noteLine(v,v.notes[0]));
  renderVolume();
}
function renderVolume(){
  const v=volumes[lang][volumeIndex],lines=exampleCode(v,example).split("\n");
  let content="";
  if(stage===0){
    const a=art[v.art]||art.steps;
    content=`<div class="reading-box"><h3>Roz ki zindagi mein</h3><p>${esc(v.story)}</p>
      <div class="concept-art" aria-hidden="true">${a.map(t=>`<span>${esc(t)}</span>`).join("")}</div></div>
      <div class="reading-box"><h3>Space station example</h3><p>${esc(v.space)}</p><p>Agli screen par code ko chhoti chhoti lines mein samjhenge.</p></div>
      <div class="reading-box"><h3>Naye lafz</h3>${[...new Map(lines.flatMap(l=>lineTerms(l,lang)).map(t=>[t[0],t])).values()].slice(0,3).map(t=>`<p><strong>${esc(t[0])}</strong> · ${esc(t[1])}</p>`).join("")}</div>`;
  }else if(stage===1){
    const notes=v.notes.filter(n=>noteLine(v,n)===lineIndex);
    content=`<p class="panel-copy">Kisi line ko select karein. Neeche uska matlab dekhein.</p>
      <div class="code">${lines.map((l,j)=>`<button class="${j===lineIndex?"selected":""}" data-line="${j}"><span class="line-no">${j+1}</span>${esc(l)||" "}</button>`).join("")}</div>
      <div class="reading-box"><h3>Line ${lineIndex+1} samjhein</h3>${(notes.length?notes.map(n=>n[1]):[lineHelp(lines[lineIndex])]).map(n=>`<p>${esc(n)}</p>`).join("")}</div>
      ${lineTerms(lines[lineIndex],lang).length?`<div class="reading-box"><h3>Symbols aur words</h3>${lineTerms(lines[lineIndex],lang).map(t=>`<p><strong>${esc(t[0])}</strong> · ${esc(t[1])}</p>`).join("")}</div>`:""}
      <button data-do="next-line" ${lineIndex===lines.length-1?"disabled":""}>Next line →</button>`;
  }else if(stage===2){
    const f=exampleFields(v.kind);
    content=`<p class="panel-copy">Value badal kar dekhein ke is guided example mein result kaise badalta hai.</p>
      ${f?`<label class="field">${esc(f.label)}<input id="exampleInput" type="${f.type}" ${f.type==="number"?`min="${f.min}" max="${f.max}" step="1"`:`maxlength="${f.max}"`} value="${esc(example)}"></label>`:""}
      <div id="exampleResult"></div><p class="panel-copy">Yeh guided simulation hai. Code aap apne Python ya Go environment mein bhi chala sakte hain.</p>`;
  }else{
    content=`<div class="reading-box"><h3>Yaad rakhne ki baat</h3><p>${esc(v.story)}</p></div>
      <div class="reading-box"><h3>Code se connection</h3>${v.notes.map(n=>`<p>${esc(n[1])}</p>`).join("")}</div>`;
  }
  openPanel("volume",lang.toUpperCase()+" · VOLUME "+String(volumeIndex+1).padStart(2,"0"),
    `<h2 id="panelTitle">${esc(v.title)}</h2><div class="tabs">${stageNames.map((n,j)=>`<button data-stage="${j}" class="${j===stage?"active":""}">${n}</button>`).join("")}</div>
    ${content}<div class="panel-actions"><button data-do="directory">Reading path</button>
    <button class="primary" data-do="${stage<3?"next-stage":"finish"}">${stage<3?"Continue →":volumeIndex===volumes[lang].length-1?"Finish collection":"Finish & next volume →"}</button></div>`);
  if(stage===2){
    const input=$("exampleInput");if(input)input.oninput=()=>{example=input.value;renderExample();};
    if(input)input.onchange=()=>{example=exampleValue(v.kind,example);input.value=example;renderExample();};
    renderExample();
  }
}
function renderExample(){
  const v=volumes[lang][volumeIndex],out=$("exampleResult");if(!out)return;
  out.innerHTML=`<div class="code">${exampleCode(v,example).split("\n").map((l,i)=>`<div class="line"><span class="line-no">${i+1}</span>${esc(l)||" "}</div>`).join("")}</div>
    <div class="reading-box trace">${exampleTrace(lang,v.kind,example).map(t=>`<p>${esc(t)}</p>`).join("")}</div>`;
}
function finish(){
  if(!progress[lang].includes(volumeIndex)){progress[lang].push(volumeIndex);save();}
  if(volumeIndex<volumes[lang].length-1)showVolume(volumeIndex+1);else directory();
}
$("panelBody").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.lang){enterHall(b.dataset.lang);return;}
  if(b.dataset.volume!==undefined){showVolume(Number(b.dataset.volume));return;}
  if(b.dataset.stage!==undefined){showVolume(volumeIndex,Number(b.dataset.stage));return;}
  if(b.dataset.line!==undefined){lineIndex=Number(b.dataset.line);renderVolume();return;}
  switch(b.dataset.do){
    case "languages":languagePicker();break;
    case "directory":directory();break;
    case "next-line":lineIndex=Math.min(volumes[lang][volumeIndex].code.split("\n").length-1,lineIndex+1);renderVolume();break;
    case "next-stage":showVolume(volumeIndex,stage+1);break;
    case "finish":finish();break;
  }
});
function updateHUD(){
  const outside=mode==="outside";
  nearest=outside?null:hall.nearest(x,z);
  const gate=outside&&nearGate(x,z),key=mode+":"+lang+":"+nearest+":"+gate;
  if(key===hudKey)return;hudKey=key;$("outside").hidden=outside;
  $("location").textContent=outside?"MOUNTAIN PATH":lang.toUpperCase()+" · READING HALL";
  $("place").textContent=outside?"Mountain Library":"Reading Hall";
  $("hint").textContent=outside?(gate?"The entrance is ready. Press 3 to enter.":"Follow the path to the library entrance."):nearest!==null?volumes[lang][nearest].title+" · Press E to read.":"Walk along the aisle. Select a topic banner to read.";
  $("action").hidden=outside?!gate:nearest===null;
  $("action").innerHTML=outside?"Enter library <kbd>3</kbd>":"Read volume <kbd>E</kbd>";
}
function interact(){
  if(mode==="outside"){if(nearGate(x,z)){if(requestedLanguage)enterHall(lang);else languagePicker();}}
  else if(nearest!==null)showVolume(nearest);
}
$("action").onclick=interact;
window.addEventListener("keydown",e=>{
  if($("panel").open)return;
  const k=e.key.toLowerCase();
  if(["w","a","s","d","arrowup","arrowleft","arrowdown","arrowright"].includes(k)){e.preventDefault();keys.add(k);}
  if(e.repeat)return;
  if(k==="3"&&mode==="outside")interact();
  if(k==="e"&&mode==="hall")interact();
  if(k==="m")directory();
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>{keys.clear();drag=null;});
for(const b of document.querySelectorAll("[data-move]")){
  b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);});
  for(const ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>keys.delete(b.dataset.move));
}
function resize(){
  const w=window.innerWidth,h=window.innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
}
function pointerSetup(canvas){
  canvas.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
    if(drag.moved){yaw-=dx*.003;pitch=Math.max(-1.18,Math.min(1.18,pitch-dy*.003));}
    drag.x=e.clientX;drag.y=e.clientY;
  });
  canvas.addEventListener("pointerup",e=>{
    if(drag&&!drag.moved&&mode==="hall"){
      ray.setFromCamera(new T.Vector2(e.clientX/window.innerWidth*2-1,-e.clientY/window.innerHeight*2+1),camera);
      const hit=ray.intersectObjects(hall.targets,false)[0];if(hit)showVolume(hit.object.userData.index);
    }drag=null;
  });
  canvas.addEventListener("pointercancel",()=>drag=null);
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!$("panel").open){
    const f=Number(keys.has("w")||keys.has("arrowup"))-Number(keys.has("s")||keys.has("arrowdown"));
    const s=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"));
    const norm=Math.hypot(f,s)||1,step=dt*5.3/norm;
    const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*step,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*step;
    const blocked=mode==="outside"?outsideBlocked:(a,b)=>hallBlocked(a,b,hall.back);
    if(!blocked(x+dx,z))x+=dx;if(!blocked(x,z+dz))z+=dz;
  }
  const ground=mode==="outside"?terrainHeight(x,z):0;
  camera.position.set(x,ground+1.68,z);camera.rotation.order="YXZ";camera.rotation.y=yaw;camera.rotation.x=pitch;
  updateHUD();renderer.render(mode==="outside"?world.scene:hall.scene,camera);requestAnimationFrame(frame);
}
try{
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  $("world").appendChild(renderer.domElement);resize();window.addEventListener("resize",resize);
  palette=makePalette();world=createMountainWorld(palette);pointerSetup(renderer.domElement);
  $("loading").hidden=true;requestAnimationFrame(frame);
}catch(err){$("loading").textContent="3D library could not start. Please enable WebGL and reload.";console.error(err);}
