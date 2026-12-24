import * as THREE from "three";
import { mergeGeometries } from "./lib/utils/BufferGeometryUtils.js";
import { workshopProgress, workshopScore, markerUnlocked, matchesWorkshopProgram } from "./workshop-rules.js";

// A small, independently explorable courtyard. Static scenery is batched by material.
export function createWorkshop() {
  const group = new THREE.Group();
  group.visible = false;
  const materials = Object.fromEntries(Object.entries({
    stone: 0xa99a7d, light: 0xe4d1a3, roof: 0x306f70, wood: 0x75503a,
    brass: 0xc8994d, water: 0x399aab, leaf: 0x4d8664, flower: 0xf0a17b,
    dark: 0x344b49
  }).map(([name, color]) => [name, new THREE.MeshStandardMaterial({
    color, roughness: name === "brass" ? .35 : .82,
    metalness: name === "brass" ? .55 : .05
  })]));
  const batches = new Map();
  function piece(geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x,y,z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),
      new THREE.Vector3(1,1,1)
    );
    geometry.applyMatrix4(matrix);
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
  }
  const box = (m,x,y,z,a,b,c,rx=0,ry=0,rz=0) =>
    piece(new THREE.BoxGeometry(a,b,c),m,x,y,z,rx,ry,rz);
  const cylinder = (m,x,y,z,a,b,h,n=10,rx=0,rz=0) =>
    piece(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,rx,0,rz);
  // The bridge overlaps the original courtyard at x=10.
  box("stone",19,-.24,1.5,20,.48,20);
  box("light",11,.015,4,5,.04,3);
  for (let x=13;x<=28;x+=2) for (let z=-7;z<=9;z+=2) {
    box((x+z)%4 ? "stone" : "light",x,.012,z,1.88,.024,1.88);
  }
  // Channel and wheel pavilion, with an open view from the entrance.
  box("dark",24,.06,1,5,.12,12);
  box("water",24,.13,1,4.5,.08,11.5);
  for (const x of [20.6,27.4]) for (const z of [-3,5]) {
    box("stone",x,.18,z,1,.36,1);
    cylinder("light",x,2.05,z,.21,.29,3.7,8);
    box("brass",x,3.8,z,.7,.2,.7);
  }
  box("wood",24,3.98,1,8, .25,9.2);
  box("roof",24,4.45,-1.35,8.5,.18,5.2,-.18);
  box("roof",24,4.45,3.35,8.5,.18,5.2,.18);
  box("brass",24,4.95,1,8.6,.18,.22);
  box("wood",21, .7,1, .4,1.4,1.8);
  box("brass",21,1.45,1,.65,.18,1.95);
  // Garden beds and repeated flowers.
  for (const z of [-6.8,9]) {
    box("light",18,.12,z,7,.24,1.4);
    box("dark",18,.25,z,6.7,.1,1.1);
    for (let j=0;j<9;j++) {
      const x=15+j*.75;
      cylinder("leaf",x,.46,z,.12,.17,.4,6);
      piece(new THREE.SphereGeometry(.19,6,4),"flower",x,.7+(j%2)*.08,z);
    }
  }
  // A small observatory marker for the optional discovery.
  cylinder("stone",28,.16,-6,.8,.95,.32);
  cylinder("brass",28,.65,-6,.24,.4,.8);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(.38), materials.brass);
  beacon.position.set(28,1.35,-6);
  group.add(beacon);
  for (const [name, geometries] of batches) {
    const merged = mergeGeometries(geometries, false);
    geometries.forEach(g=>g.dispose());
    const mesh = new THREE.Mesh(merged, materials[name]);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const wheel = new THREE.Group();
  const axle = new THREE.Group();
  axle.position.set(23,1.55,1);
  axle.rotation.y=-Math.PI/2;
  axle.add(wheel);
  // The wheel spins in its local XY plane, facing the courtyard entrance.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15,.12,8,24),materials.wood);
  wheel.add(rim);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(.13,1.15,.16),materials.brass);
    spoke.position.set(Math.sin(a)*.57,Math.cos(a)*.57,0);
    spoke.rotation.z=-a;
    wheel.add(spoke);
    const paddle=new THREE.Mesh(new THREE.BoxGeometry(.48,.24,.64),materials.wood);
    paddle.position.set(Math.sin(a)*1.18,Math.cos(a)*1.18,0);
    paddle.rotation.z=-a;
    wheel.add(paddle);
  }
  group.add(axle);
  return { group, wheel, beacon };
}

const STORAGE = "world-beyond-sunwater-v1";
const stages = ["Learn","Experiment","Play","Solve","Build"];
const read = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE)) || {}; }
  catch { return {}; }
};
const write = data => {
  try { localStorage.setItem(STORAGE, JSON.stringify(data)); return true; }
  catch { return false; }
};

export function createWorkshopUI({ onProgress, onClose, onRequestOpen }) {
  const dialog=document.getElementById("workshopDialog");
  const interact=document.getElementById("workshopInteract");
  let data=read(), language="go", kind="terminal", step=0, charge=2, played=false;
  let storageOK=true;
  const progress=()=>workshopProgress(data);
  function save(){ storageOK=write(data); onProgress(progress(),storageOK); }
  function close(){ if(dialog.open)dialog.close(); }
  dialog.addEventListener("close",onClose);
  function open(target) {
    kind=target;
    if(kind==="terminal") step=Math.min(progress()[language],4);
    played=false;charge=2;
    render();
    if(!dialog.open)dialog.showModal();
  }
  function complete(){
    const p=progress();
    if(p[language]===step){data[language]=step+1;save();}
    if(step<4){step++;played=false;charge=2;render();}
    else render();
  }
  const codeTemplate=()=>language==="go"
    ? 'package main\n\nimport "fmt"\n\nfunc main() {\n    charge := 3\n    fmt.Println(__)\n}'
    : 'charge = 3\nprint(__)';
  function render(){
    const p=progress();
    if(kind==="discovery"){
      dialog.innerHTML=`<div class="wk-head"><span>SUNWATER WORKSHOP</span><button data-action="close" aria-label="Close">×</button></div>
        <h2 id="workshopTitle">The prism marker</h2>
        <p>${markerUnlocked(p) ? "The restored wheel powers this marker. Its prism records your discovery." : "The marker is quiet. Restore the workshop wheel by completing either language journey, then return here."}</p>
        <button data-action="discover" ${p.discovery||!markerUnlocked(p)?"disabled":""}>${p.discovery?"Discovery recorded":"Activate marker"}</button>`;
      return;
    }
    const done=p[language]===5;
    const intro=[
      "A variable gives a value a name. The wheel doubles its input charge to produce power.",
      "Change the charge and observe how the wheel's output changes.",
      "Send exactly 6 power to the wheel. Try different charges until the waterwheel turns.",
      "The input charge is 4. What power does the wheel produce?",
      "Replace __ with an expression that doubles charge. This is a guided code check, and your code is not executed."
    ];
    const example=language==="go" ? 'package main\n\nimport "fmt"\n\nfunc main() {\n    charge := 3\n    fmt.Println(charge * 2)\n}' : 'charge = 3\nprint(charge * 2)';
    dialog.innerHTML=`<div class="wk-head"><span>SUNWATER WORKSHOP</span><button data-action="close" aria-label="Close">×</button></div>
      <h2 id="workshopTitle">Restore the waterwheel</h2>
      <div class="wk-languages"><button data-lang="go" aria-pressed="${language==="go"}">Go</button><button data-lang="python" aria-pressed="${language==="python"}">Python</button></div>
      <div class="wk-stages">${stages.map((s,i)=>`<button data-step="${i}" ${i>p[language]?"disabled":""} aria-current="${i===step?"step":"false"}">${i<p[language]?"✓ ":""}${s}</button>`).join("")}</div>
      <h3>${stages[step]}</h3><p>${intro[step]}</p><div id="wkTask"></div>
      <p id="wkFeedback" role="status"></p>
      <div class="wk-foot"><span id="wkScore">${workshopScore(p).xp} XP · Level ${workshopScore(p).level}${storageOK?"":" · Session only"}</span>
      <button data-action="next" id="wkNext" ${step===0||done&&step===4?"":"hidden"}>${done&&step===4?"Close":"Continue →"}</button></div>`;
    const task=dialog.querySelector("#wkTask");
    if(step===0){
      task.innerHTML=`<pre></pre><p>${language==="go"?"package main and func main() define the program entry point. := declares a local variable.":"The = sign assigns a value to a variable. print() displays it."} Multiplication uses *.</p>`;
      task.querySelector("pre").textContent=example;
    }else if(step===1||step===2){
      task.innerHTML=`<label>Input charge <input id="wkCharge" type="range" min="1" max="5" value="${charge}"></label>
        <p id="wkOutput"></p><div class="wk-meter"><i></i></div>
        <button data-action="run">${step===1?"Test charge":"Send power"}</button>
        <button data-action="next" id="wkTaskNext" hidden>Continue →</button>`;
      updateMeter();
      task.querySelector("input").addEventListener("input",e=>{charge=Number(e.target.value);updateMeter();});
    }else if(step===3){
      task.innerHTML=`<label>Power output <input id="wkAnswer" type="number" min="0" max="20"></label>
        <button data-action="answer">Check</button><button data-action="hint">Hint</button>
        <button data-action="next" id="wkTaskNext" hidden>Continue →</button>`;
    }else{
      task.innerHTML=`<label for="wkCode">Edit the expression</label><textarea id="wkCode" rows="8" spellcheck="false"></textarea>
        <button data-action="build">Check program</button><button data-action="hint">Hint</button>`;
      task.querySelector("textarea").value=codeTemplate();
    }
  }
  function updateMeter(){
    dialog.querySelector("#wkOutput").textContent=`Charge ${charge} → Power ${charge*2}`;
    dialog.querySelector(".wk-meter i").style.width=charge*20+"%";
  }
  const feedback=text=>{dialog.querySelector("#wkFeedback").textContent=text;};
  const allowNext=()=>{dialog.querySelector("#wkTaskNext").hidden=false;};
  dialog.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b||b.disabled)return;
    if(b.dataset.lang){language=b.dataset.lang;step=Math.min(progress()[language],4);played=false;render();return;}
    if(b.dataset.step!==undefined){step=Number(b.dataset.step);played=false;render();return;}
    switch(b.dataset.action){
      case "close":close();break;
      case "discover":data.discovery=true;save();render();break;
      case "next":if(step===4&&progress()[language]===5)close();else complete();break;
      case "run":
        if(step===1){played=true;feedback("The output is twice the input. Continue when ready.");allowNext();}
        else if(charge*2===6){played=true;feedback("The wheel turns steadily. The target is reached.");allowNext();onProgress(progress(),storageOK,true);}
        else{feedback("Adjust the charge until the output is 6.");}
        break;
      case "answer":
        if(Number(dialog.querySelector("#wkAnswer").value)===8){feedback("Correct. Four doubled is eight.");allowNext();}
        else feedback("Multiply the input, 4, by 2. Try again.");
        break;
      case "hint":feedback(step===4?"Use charge * 2 in place of __.":"The wheel multiplies charge by 2.");break;
      case "build":{
        const actual=dialog.querySelector("#wkCode").value;
        if(matchesWorkshopProgram(actual,codeTemplate())){
          if(progress()[language]<5){data[language]=5;save();}
          feedback("Program pattern complete. The workshop is restored.");
          const {xp,level}=workshopScore(progress());
          dialog.querySelector("#wkScore").textContent=`${xp} XP · Level ${level}${storageOK?"":" · Session only"}`;
          dialog.querySelector("#wkNext").hidden=false;
          dialog.querySelector("#wkNext").textContent="Close";
        }else feedback("Keep the starter structure and replace __ with charge * 2.");
        break;
      }
    }
  });
  return { open, close, progress, updatePrompt(target) {
    interact.hidden=!target;
    interact.textContent=target==="discovery"?"Inspect prism · E":"Workshop console · E";
    interact.onclick=()=>{if(target)onRequestOpen(target);};
  }};
}
