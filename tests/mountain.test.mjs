import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {volumes} from "../docs/mountain-volumes.js";
import {exampleFields,exampleValue,exampleCode,exampleTrace,noteLine} from "../docs/mountain-examples.js";
import {lineTerms} from "../docs/mountain-glossary.js";

test("beginner glossary explains code words and symbols",()=>{
  assert.deepEqual(lineTerms('print("Hello")',"python").map(t=>t[0]),["print()","Parentheses","Text literal"]);
  assert.ok(lineTerms("energy := 3","go").some(t=>t[0]==="Short declaration"));
});

test("each collection has ordered, annotated reading volumes",()=>{
  for(const [lang,items] of Object.entries(volumes)){
    assert.equal(items.length,24,lang);
    assert.equal(new Set(items.map(v=>v.title)).size,items.length);
    for(const v of items){
      assert.ok(v.story.length>30&&v.space.length>15,v.title);
      assert.ok(v.notes.length>=2,v.title);
      for(const note of v.notes)assert.ok(noteLine(v,note)>=0,lang+" "+v.title+" "+note[0]);
      const fields=exampleFields(v.kind),value=fields?.value??"";
      assert.ok(!/\{\{(?:n|text)\}\}/.test(exampleCode(v,value)),v.title);
      assert.ok(exampleTrace(lang,v.kind,value).every(s=>typeof s==="string"&&s.length),v.title);
      if(fields?.type==="number"){
        assert.equal(exampleValue(v.kind,-100),fields.min);
        assert.equal(exampleValue(v.kind,1000),fields.max);
      }
    }
  }
});
test("Python examples run with their default guided values",t=>{
  const py=process.platform==="win32"?"python":"python3";
  if(spawnSync(py,["--version"]).status!==0){t.skip("Python unavailable");return;}
  const dir=mkdtempSync(join(tmpdir(),"mountain-python-"));
  try{
    for(const v of volumes.python){
      const code=exampleCode(v,exampleFields(v.kind)?.value??"");
      // Windows sandboxes can block asyncio's loopback socket creation.
      const compileOnly=process.platform==="win32"&&v.kind==="async";
      const run=spawnSync(py,compileOnly?["-c","import sys; compile(sys.argv[1], '<lesson>', 'exec')",code]:["-c",code],
        {cwd:dir,input:"Mira\n",encoding:"utf8",timeout:30000});
      assert.equal(run.status,0,v.title+" "+run.stderr);
      if(!compileOnly)assert.ok(run.stdout.trim(),v.title);
    }
  }finally{rmSync(dir,{recursive:true,force:true});}
});
test("Go examples compile when Go is installed",t=>{
  if(spawnSync("go",["version"]).status!==0){t.skip("Go unavailable");return;}
  const dir=mkdtempSync(join(tmpdir(),"mountain-go-"));
  try{
    for(const v of volumes.go){
      const code=exampleCode(v,exampleFields(v.kind)?.value??"");
      const file=join(dir,v.title==="Testing a function"?"mission_test.go":"main.go");
      writeFileSync(file,code);
      const run=spawnSync("go",["test",file],{cwd:dir,encoding:"utf8",timeout:120000});
      assert.equal(run.status,0,v.title+" "+run.stdout+" "+run.stderr);
    }
  }finally{rmSync(dir,{recursive:true,force:true});}
});
