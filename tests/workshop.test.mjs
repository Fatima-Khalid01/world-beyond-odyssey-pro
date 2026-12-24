import test from "node:test";
import assert from "node:assert/strict";
import {
  workshopProgress, workshopScore, markerUnlocked, matchesWorkshopProgram,
  restoreWorkshop, saveWorkshop, completeWorkshopStage, workshopTargetAt
} from "../docs/workshop-rules.js";

test("progress is bounded and missing values start at zero",()=>{
  assert.deepEqual(workshopProgress(),{go:0,python:0,discovery:false});
  assert.deepEqual(workshopProgress({go:12,python:-2,discovery:true}),{go:5,python:0,discovery:true});
});
test("XP is derived from completed stages and discovery",()=>{
  assert.deepEqual(workshopScore({go:5,python:0,discovery:false}),{xp:100,level:2});
  assert.deepEqual(workshopScore({go:5,python:5,discovery:true}),{xp:230,level:3});
});
test("either language unlocks the marker after all five stages",()=>{
  assert.equal(markerUnlocked({go:4,python:4}),false);
  assert.equal(markerUnlocked({go:5}),true);
  assert.equal(markerUnlocked({python:5}),true);
});
test("guided code checks accept spacing and reject incorrect expressions",()=>{
  const template="charge = 3\nprint(__)";
  assert.equal(matchesWorkshopProgram("charge=3\nprint(charge * 2)",template),true);
  assert.equal(matchesWorkshopProgram("charge=3\nprint(charge + 2)",template),false);
});

test("console and prism accept a broad radius and reject distant players",()=>{
  assert.equal(workshopTargetAt(16,1),"terminal");
  assert.equal(workshopTargetAt(23,-1),"terminal");
  assert.equal(workshopTargetAt(24,-6),"discovery");
  assert.equal(workshopTargetAt(28,-2),"discovery");
  assert.equal(workshopTargetAt(12,8),null);
});
test("power is earned during Play and survives a serialized reload",()=>{
  let p=restoreWorkshop();
  assert.equal(p.powered,false);
  p=completeWorkshopStage(p,"go",0);
  p=completeWorkshopStage(p,"go",1);
  assert.equal(p.powered,false);
  p=completeWorkshopStage(p,"go",2);
  assert.equal(p.powered,true);
  assert.equal(p.go,3);
  assert.equal(markerUnlocked(p),false);
  const restored=restoreWorkshop(JSON.parse(JSON.stringify(saveWorkshop(p))));
  assert.equal(restored.powered,true);
  assert.equal(restored.go,3);
  assert.equal(restored.python,0);
  assert.equal(workshopScore(restored).xp,60);
});
test("language progress stays separate and cannot skip stages",()=>{
  let p=restoreWorkshop();
  assert.deepEqual(completeWorkshopStage(p,"go",4),p);
  for(let i=0;i<5;i++)p=completeWorkshopStage(p,"go",i);
  assert.equal(markerUnlocked(p),true);
  p=completeWorkshopStage(p,"python",0);
  assert.equal(p.go,5);
  assert.equal(p.python,1);
  p.discovery=true;
  const restored=restoreWorkshop(JSON.parse(JSON.stringify(saveWorkshop(p))));
  assert.equal(restored.discovery,true);
  assert.deepEqual(workshopScore(restored),{xp:150,level:2});
});
test("version 1 progress migrates without losing earned stages",()=>{
  assert.deepEqual(restoreWorkshop({go:3,python:1,discovery:false}),{
    go:3,python:1,discovery:false,version:2,powered:true
  });
  assert.equal(restoreWorkshop({go:2}).powered,false);
  assert.equal(restoreWorkshop(null).powered,false);
});
