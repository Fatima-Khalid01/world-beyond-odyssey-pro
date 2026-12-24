import test from "node:test";
import assert from "node:assert/strict";
import {createWorkshopUI} from "../docs/workshop-ui.js";

// Minimal dialog adapter for exercising the same event handlers as the browser.
class Element {
  constructor(){this.listeners={};this.nodes=new Map();this.dataset={};this.style={};this.open=false;}
  set innerHTML(value){this.html=value;this.nodes.clear();}
  get innerHTML(){return this.html||"";}
  querySelector(selector){
    if(!this.nodes.has(selector))this.nodes.set(selector,new Element());
    return this.nodes.get(selector);
  }
  querySelectorAll(){return Array.from({length:5},(_,i)=>this.querySelector("stage"+i));}
  addEventListener(type,fn){this.listeners[type]=fn;}
  showModal(){this.open=true;}
  close(){this.open=false;this.listeners.close?.();}
  clickAction(action){
    const button={dataset:{action},disabled:false};
    this.listeners.click({target:{closest:()=>button}});
  }
  clickLanguage(lang){
    const button={dataset:{lang},disabled:false};
    this.listeners.click({target:{closest:()=>button}});
  }
}

test("Play powers the wheel, discovery is gated, and reload restores both paths",()=>{
  const storage=new Map();
  globalThis.localStorage={
    getItem:key=>storage.get(key)??null,
    setItem:(key,value)=>storage.set(key,value)
  };
  let dialog;
  globalThis.document={getElementById:id=>id==="workshopDialog"?dialog:new Element()};
  const events=[];
  const create=()=>{
    dialog=new Element();
    return createWorkshopUI({onProgress:(_p,_ok,event)=>events.push(event),onClose:()=>{},onRequestOpen:()=>{},onWatch:()=>{}});
  };
  let ui=create();
  ui.open("discovery");
  dialog.clickAction("discover");
  assert.equal(ui.progress().discovery,false);
  ui.close();
  ui.open("terminal");
  dialog.clickAction("next");
  dialog.clickAction("run");
  dialog.clickAction("next");
  dialog.clickAction("run"); // Default charge 2 is incorrect.
  assert.equal(ui.progress().powered,false);
  dialog.querySelector("#wkTask").querySelector("input").listeners.input({target:{value:"3"}});
  dialog.clickAction("run");
  assert.equal(ui.progress().powered,true);
  assert.equal(ui.progress().go,3);
  assert.ok(events.includes("powered"));
  ui=create(); // Simulate a page reload with the same storage.
  assert.equal(ui.progress().powered,true);
  assert.equal(ui.progress().go,3);
  ui.open("terminal");
  dialog.clickLanguage("python");
  dialog.clickAction("next");
  assert.equal(ui.progress().python,1);
  assert.equal(ui.progress().go,3);
  dialog.clickLanguage("go");
  dialog.querySelector("#wkAnswer").value="8";
  dialog.clickAction("answer");
  dialog.clickAction("next");
  dialog.querySelector("#wkCode").value='package main\n\nimport "fmt"\n\nfunc main() {\n    charge := 3\n    fmt.Println(charge * 2)\n}';
  dialog.clickAction("build");
  assert.equal(ui.progress().go,5);
  ui.close();
  ui.open("discovery");
  dialog.clickAction("discover");
  assert.equal(ui.progress().discovery,true);
  assert.equal(create().progress().discovery,true);
  assert.ok(events.includes("discovery"));
  delete globalThis.document;
  delete globalThis.localStorage;
});
