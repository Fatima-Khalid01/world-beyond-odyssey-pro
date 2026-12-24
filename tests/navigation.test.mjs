import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("world menu keeps original challenge controls and routes learning to the library",()=>{
  const index=read("docs/index.html"),game=read("docs/game.js");
  for(const id of ["pythonStart","goStart","pythonChallenge","goChallenge","workshopStart"])
    assert.ok(index.includes('id="'+id+'"'),id);
  assert.ok(index.includes('src="game.js?'));
  assert.ok(index.includes('"./mountain-library.html"'));
  assert.ok(index.includes('openMountainLearning("python")'));
  assert.ok(index.includes('openMountainLearning("go")'));
  assert.ok(game.includes('startChallenge(pendingChallengeLanguage,"beginner")'));
  assert.ok(game.includes('startChallenge(pendingChallengeLanguage,"adventurous")'));
});
test("library has a return route and respects the selected language",()=>{
  const page=read("docs/mountain-library.html"),app=read("docs/mountain-app.js");
  assert.ok(page.includes('id="backWorlds"'));
  assert.ok(app.includes('location.assign("./index.html")'));
  assert.ok(app.includes('params.get("language")'));
  assert.ok(app.includes('if(requestedLanguage)enterHall(lang)'));
});
