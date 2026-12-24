import test from "node:test";
import assert from "node:assert/strict";
import { workshopProgress, workshopScore, markerUnlocked, matchesWorkshopProgram } from "../docs/workshop-rules.js";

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
