export function exampleFields(kind){
  if(["program","programFile","async","defer"].includes(kind))return null;
  if(["message","input","upper","append","error","file","class","dataclass","unpack","inheritance","interface"].includes(kind))
    return {type:"text",label:kind==="error"?"Number as text":"Your example text",value:kind==="error"?"12":kind==="input"?"Mira":"Nova",max:32};
  return {type:"number",label:kind==="branch"?"Energy":"Example value",min:kind==="for"?1:0,max:kind==="while"?5:kind==="for"?6:12,value:kind==="while"?2:kind==="branch"?6:3};
}
export function exampleValue(kind,value){
  const f=exampleFields(kind);if(!f)return "";
  if(f.type==="text")return String(value??f.value).replace(/[\r\n]/g," ").slice(0,f.max);
  const n=Number(value);return Number.isFinite(n)?Math.min(f.max,Math.max(f.min,Math.round(n))):f.value;
}
export function exampleCode(volume,value){
  const v=exampleValue(volume.kind,value);
  return volume.code.replaceAll("{{n}}",String(v)).replaceAll("{{text}}",JSON.stringify(String(v)));
}
export function exampleTrace(lang,kind,value){
  const v=exampleValue(kind,value),go=lang==="go",truth=go?"true":"True";
  switch(kind){
    case "program":return ["Computer enters the program.","Output: Welcome to the station"];
    case "message":return ["The output function receives text.","Output: "+v];
    case "value":return ["oxygen stores "+v+".","Output: "+v];
    case "convert":return ["Text "+JSON.stringify(String(v))+" becomes an integer.", "Output: "+(Number(v)+1)];
    case "half":return ["Convert "+v+" to float64.","Output: "+v/2];
    case "multiply":return ["Each cell supplies 3 units.","Output: "+v+" × 3 = "+v*3];
    case "input":{const name=go?(String(v).trim().split(/\s+/)[0]||""):v;return ["The input is stored as "+JSON.stringify(name)+".","Output: Hello "+name];}
    case "branch":return [v+" >= 5 is "+(v>=5?truth:go?"false":"False")+".","Output: "+(v>=5?"Ready":"Recharge")];
    case "for":return ["The counter starts at 1.","Output: "+Array.from({length:v},(_,i)=>"Panel "+(i+1)).join(" · ")];
    case "while":return ["Charge changes: "+Array.from({length:6-v},(_,i)=>v+i).join(" → "),"Output: 5"];
    case "upper":return ["Convert letters to uppercase.","Output: "+String(v).toUpperCase()+(go?"":" · Length: "+Array.from(String(v)).length)];
    case "append":return ["Cargo becomes [map, water, "+v+"].","Output: "+v];
    case "map":return ["Look up the key oxygen.","Output: "+v];
    case "double":return ["The function receives "+v+".","Output: "+v+" × 2 = "+v*2];
    case "class":return ["The new Ship object stores its name.","Output: "+v];
    case "dataclass":return ["The Mission record stores its title.","Output: "+v];
    case "struct":return ["The Ship record stores Energy = "+v+".","Output: "+v];
    case "unpack":return ["The pair is unpacked into name and crew.","Output: "+v+" 3"];
    case "comprehension":return ["Multiply each item by 2.","Output: [2, "+v*2+", 6]"];
    case "generator":return ["Yield each panel number in order.","Output: "+Array.from({length:v},(_,i)=>i+1).join(" · ")];
    case "inheritance":return ["ExplorerShip uses Ship initialization.","Output: Explorer "+v];
    case "interface":return ["Ship implements Speaker through its Speak method.","Output: "+v];
    case "constant":return ["idle is 0 and ready is 1.","Output: "+(v+1)];
    case "switch":return ["Conditions are checked in order.","Output: "+(v>=8?"Full":v>=4?"Ready":"Charge")];
    case "defer":return ["Closed is deferred until main returns.","Output: Opened → Closed"];
    case "identity":return ["The generic function returns its input.","Output: "+v];
    case "assert":return ["The doubled value matches the expected result.",go?"Test passed (when run with go test).":"Output: Test passed"];
    case "async":return ["The coroutine yields control briefly.","Output: Ready"];
    case "programFile":return ["Read notes.txt as bytes and convert to text if successful.","Output depends on the file. If missing: Could not read file"];
    case "pointer":return ["The pointer refers to energy.","Output after update: "+v];
    case "error":{const ok=/^[+-]?\d+$/.test(String(v).trim())&&Number.isSafeInteger(Number(v));return [ok?"Conversion succeeds.":"Conversion fails and the error branch runs.","Output: "+(ok?Number(v):"Enter a whole number")];}
    case "file":return ["The example writes "+JSON.stringify(v)+" to notes.txt and closes it.","Output: 3.0 (square root of 9)"];
    default:return ["Read the example.",""];
  }
}
export function noteLine(volume,note){return volume.code.split("\n").findIndex(line=>line.includes(note[0]));}
