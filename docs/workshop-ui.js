import {
  restoreWorkshop, saveWorkshop, completeWorkshopStage, workshopScore,
  markerUnlocked, matchesWorkshopProgram
} from "./workshop-rules.js?v=2";

const KEY="world-beyond-sunwater-v2";
const OLD_KEY="world-beyond-sunwater-v1";
const stages=["Learn","Experiment","Play","Solve","Build"];
function read() {
  try {
    const current=localStorage.getItem(KEY);
    if(current){
      try {
        const parsed=JSON.parse(current);
        if(parsed&&parsed.version===2)return restoreWorkshop(parsed);
      } catch { /* Try the previous save below. */ }
    }
    return restoreWorkshop(JSON.parse(localStorage.getItem(OLD_KEY)||"{}"));
  } catch { return restoreWorkshop(); }
}

export function createWorkshopUI({onProgress,onClose,onRequestOpen,onWatch}) {
  const dialog=document.getElementById("workshopDialog");
  const interact=document.getElementById("workshopInteract");
  let data=read(), language="go", kind="terminal", step=0, charge=2, storageOK=true;
  const progress=()=>({...data});
  function save(event="progress"){
    try { localStorage.setItem(KEY,JSON.stringify(saveWorkshop(data)));storageOK=true; }
    catch { storageOK=false; }
    onProgress(progress(),storageOK,event);
  }
  function complete(){
    const next=completeWorkshopStage(data,language,step);
    if(next[language]!==data[language]){data=next;save();}
    if(step<4){step++;charge=2;render();}
  }
  function close(){ if(dialog.open)dialog.close(); }
  dialog.addEventListener("close",onClose);
  function open(target){
    kind=target;
    if(kind==="terminal")step=Math.min(data[language],4);
    charge=2;render();
    if(!dialog.open)dialog.showModal();
  }
  const codeTemplate=()=>language==="go"
    ? 'package main\n\nimport "fmt"\n\nfunc main() {\n    charge := 3\n    fmt.Println(__)\n}'
    : 'charge = 3\nprint(__)';
  const example=()=>codeTemplate().replace("__","charge * 2");
  const scoreText=()=>{
    const {xp,level}=workshopScore(data);
    return `${xp} XP · Level ${level}${storageOK?"":" · Session only"}`;
  };
  function render(){
    if(kind==="discovery"){
      const unlocked=markerUnlocked(data);
      dialog.innerHTML=`<div class="wk-head"><span>SUNWATER · PRISM</span><button data-action="close" aria-label="Close">×</button></div>
        <h2 id="workshopTitle">The prism marker</h2>
        <p>${data.discovery?"Discovery complete. The prism is lit and your reward is saved.":unlocked?"The wheel has supplied power. Activate the prism to record your discovery.":"Complete all five stages in Go or Python to activate this prism."}</p>
        <div class="wk-progress-list"><b>Go ${data.go}/5</b><b>Python ${data.python}/5</b></div>
        <button data-action="discover" ${!unlocked||data.discovery?"disabled":""}>${data.discovery?"Discovery recorded":"Activate prism"}</button>
        ${!unlocked?'<p class="wk-help">Return to the waterwheel console to finish the remaining stages.</p>':""}
        <p role="status" id="wkFeedback"></p><div class="wk-foot"><span>${scoreText()}</span></div>`;
      return;
    }
    const instructions=[
      ["A variable is a name for a value. Here, charge is 3 and the wheel doubles it.",
       "Read the example below. Select Continue when you understand that 3 × 2 gives 6."],
      ["Experiment means try a change and observe the result.",
       "Move the Input charge slider. Select Test charge to confirm your experiment, then Continue."],
      ["The wheel needs exactly 6 power to start. Each charge gives twice as much power.",
       "Move the Input charge slider until Output power is 6, then select Send power."],
      ["A prediction is your answer before checking it.",
       "The charge is 4. Type the power it produces in the box, select Check, then Continue."],
      ["Build a small program that prints the doubled charge.",
       "Replace __ in the code box with charge * 2. Select Check program to check this guided pattern. The code is not executed."]
    ];
    const completed=data[language]===5;
    dialog.innerHTML=`<div class="wk-head"><span>SUNWATER · WATERWHEEL</span><button data-action="close" aria-label="Close">×</button></div>
      <h2 id="workshopTitle">Restore the waterwheel</h2>
      <div class="wk-languages"><button data-lang="go" aria-pressed="${language==="go"}">Go</button><button data-lang="python" aria-pressed="${language==="python"}">Python</button></div>
      <p class="wk-help">Go is the main path. Switch to Python any time to practice separately.</p>
      <div class="wk-stages">${stages.map((s,i)=>`<button data-step="${i}" ${i>data[language]?"disabled":""} aria-current="${i===step?"step":"false"}">${i<data[language]?"✓ ":""}${i+1}. ${s}</button>`).join("")}</div>
      <p class="wk-help" id="wkStageCount">${data[language]}/5 stages complete. Finish each stage to unlock the next.</p>
      <h3>${stages[step]}</h3><p>${instructions[step][0]}</p>
      <p class="wk-instruction">${instructions[step][1]}</p><div id="wkTask"></div>
      <p id="wkFeedback" role="status"></p>
      <div class="wk-foot"><span id="wkScore">${scoreText()}</span><button data-action="next" id="wkNext" ${step===0?"":"hidden"}>Continue →</button></div>`;
    const task=dialog.querySelector("#wkTask");
    if(step===0){
      task.innerHTML="<pre></pre><p></p>";
      task.querySelector("pre").textContent=example();
      task.querySelector("p").textContent=language==="go"
        ?"In Go, package main and func main() start the program. := gives a local value a name. * means multiply."
        :"In Python, = gives a value a name. print() shows the result. * means multiply.";
    }else if(step===1||step===2){
      task.innerHTML=`<label>Input charge <input id="wkCharge" type="range" min="1" max="5" value="${charge}"></label>
        <p id="wkOutput"></p><div class="wk-meter"><i></i></div>
        <button data-action="run">${step===1?"Test charge":"Send power"}</button>
        <button data-action="watch" id="wkWatch" hidden>Watch wheel</button>`;
      updateMeter();
      task.querySelector("input").addEventListener("input",e=>{charge=Number(e.target.value);updateMeter();});
    }else if(step===3){
      task.innerHTML='<label>Output power <input id="wkAnswer" type="number" min="0" max="20"></label><button data-action="answer">Check</button><button data-action="hint">Hint</button>';
    }else{
      task.innerHTML='<label for="wkCode">Program code</label><textarea id="wkCode" rows="8" spellcheck="false"></textarea><button data-action="build">Check program</button><button data-action="hint">Hint</button>';
      task.querySelector("textarea").value=completed?example():codeTemplate();
    }
    if(completed)feedback("This language journey is complete. You can review any stage.");
  }
  function updateMeter(){
    dialog.querySelector("#wkOutput").textContent=`Input ${charge} → Output power ${charge*2}`;
    dialog.querySelector(".wk-meter i").style.width=charge*20+"%";
  }
  function feedback(message){dialog.querySelector("#wkFeedback").textContent=message;}
  function nextButton(){dialog.querySelector("#wkNext").hidden=false;}
  function refreshProgress(){
    dialog.querySelector("#wkScore").textContent=scoreText();
    dialog.querySelector("#wkStageCount").textContent=`${data[language]}/5 stages complete. Finish each stage to unlock the next.`;
    dialog.querySelectorAll("[data-step]").forEach((button,i)=>{
      button.disabled=i>data[language];
      button.textContent=`${i<data[language]?"✓ ":""}${i+1}. ${stages[i]}`;
    });
  }
  dialog.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b||b.disabled)return;
    if(b.dataset.lang){
      language=b.dataset.lang;step=Math.min(data[language],4);charge=2;render();return;
    }
    if(b.dataset.step!==undefined){step=Number(b.dataset.step);charge=2;render();return;}
    switch(b.dataset.action){
      case "close":close();break;
      case "watch":close();onWatch();break;
      case "discover":
        if(markerUnlocked(data)&&!data.discovery){
          data.discovery=true;save("discovery");render();
          feedback("Prism activated! Discovery complete. 30 XP earned.");
        }break;
      case "next":if(step<4)complete();break;
      case "run":
        if(step===1){feedback("Success! Output is twice the input. Select Continue.");nextButton();}
        else if(charge*2===6){
          const wasPowered=data.powered;
          if(data[language]===2){data=completeWorkshopStage(data,language,2);save(wasPowered?"progress":"powered");}
          feedback("Waterwheel powered! It will keep turning. Watch the wheel or continue to Solve.");
          dialog.querySelector("#wkWatch").hidden=false;nextButton();
          refreshProgress();
        }else feedback("Output is not 6 yet. Set the input charge to 3 and try again.");
        break;
      case "answer":
        if(dialog.querySelector("#wkAnswer").value.trim()==="8"){feedback("Correct! 4 × 2 = 8. Select Continue.");nextButton();}
        else feedback("Multiply 4 by 2. Enter the result and select Check.");
        break;
      case "hint":feedback(step===4?"Replace __ with charge * 2.":"Multiply the input 4 by 2.");break;
      case "build":
        if(matchesWorkshopProgram(dialog.querySelector("#wkCode").value,codeTemplate())){
          if(data[language]===4){data=completeWorkshopStage(data,language,4);save();}
          feedback("Program pattern complete! This language journey is 5/5. Close this panel and follow the prism waypoint.");
          refreshProgress();
          dialog.querySelector("#wkNext").hidden=true;
        }else feedback("Keep the example structure and replace __ with charge * 2.");
        break;
    }
  });
  return {open,close,progress,updatePrompt(target){
    interact.hidden=!target;
    interact.textContent=target==="discovery"?"Inspect prism · E":"Use waterwheel console · E";
    interact.onclick=()=>{if(target)onRequestOpen(target);};
  }};
}
