import test from "node:test";
import assert from "node:assert/strict";
import {libraryShelves} from "../docs/library-curriculum.js";
import {demos,cleanProgress,readProgress,saveProgress,readingStageCount,finished,runDemo,LIBRARY_KEY} from "../docs/library-rules.js";

test("each shelf starts with an analogy and has an explanation and guided example",()=>{
  for(const lang of ["python","go"]){
    assert.equal(libraryShelves[lang].length,demos[lang].length);
    assert.ok(libraryShelves[lang].length<=10);
    libraryShelves[lang].forEach((s,i)=>{
      for(const field of ["title","real","analogy","bridge","code"])assert.ok(s[field]?.length,lang+" "+i+" "+field);
      assert.ok(s.steps.length>=2);assert.ok(s.slides.length>=3);
      for(const slide of s.slides)for(const key of ["title","explain","code","takeaway"])assert.ok(slide[key]?.length);
      assert.equal(readingStageCount(s),s.slides.length+3);
      const demo=demos[lang][i];assert.equal(runDemo(lang,i,demo.fields.map(f=>f.value)).length,2);
    });
  }
});
test("reading progress is bounded and remains separate by language",()=>{
  const p=cleanProgress({python:{0:999,1:-1,2:"3"},go:{0:2,99:3}},libraryShelves);
  assert.equal(p.python[0],readingStageCount(libraryShelves.python[0]));
  assert.equal(p.python[1],undefined);assert.equal(p.python[2],undefined);
  assert.equal(p.go[0],2);assert.equal(p.go[99],undefined);
  assert.equal(finished(p,"python",0,libraryShelves.python[0]),true);
  assert.equal(finished(p,"go",0,libraryShelves.go[0]),false);
});
test("storage errors and malformed saves recover",()=>{
  const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const p=readProgress(store,libraryShelves);p.go[0]=3;
  assert.equal(saveProgress(store,p),true);assert.equal(readProgress(store,libraryShelves).go[0],3);
  data.set(LIBRARY_KEY,"{");assert.deepEqual(readProgress(store,libraryShelves),{python:{},go:{}});
  assert.equal(saveProgress({setItem(){throw Error("blocked");}},p),false);
});
test("examples update values and handle invalid inputs without executing code",()=>{
  assert.match(runDemo("python",2,[7,3])[1],/21/);
  assert.match(runDemo("python",3,[1])[1],/else/);
  assert.match(runDemo("python",7,["hello"])[1],/ValueError/);
  assert.match(runDemo("go",5,[8])[1],/16/);
  assert.match(runDemo("go",6,[999])[1],/History/);
  assert.match(runDemo("go",2,[17,0])[1],/0/);
});
