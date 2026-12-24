// Guided examples and reading progress. No learner code is executed.
export const LIBRARY_KEY="world-beyond-reading-library-v1";
const number=(label,min,max,value)=>({label,type:"number",min,max,value});
const words=(label,value)=>({label,type:"text",value});
const n=number;
export const demos={
  python:[
    {fields:[words("Announcement","Welcome")],run:([a])=>["print() receives the text.","Output: "+a]},
    {fields:[n("Borrowed books",0,20,4)],run:([a])=>["borrowed = "+a,"The variable now holds "+a+"."]},
    {fields:[n("Price per item",1,20,7),n("Quantity",1,10,3)],run:([a,b])=>["total = "+a+" * "+b,"Receipt total: "+(a*b)]},
    {fields:[n("Energy",0,10,6)],run:([a])=>["energy >= 5 is "+(a>=5?"True":"False"),"The "+(a>=5?"if":"else")+" branch runs."]},
    {fields:[n("Number of plants",1,6,3)],run:([a])=>["range(1, "+(a+1)+")","Visits: "+Array.from({length:a},(_,i)=>i+1).join(", ")]},
    {fields:[n("Input number",0,20,6)],run:([a])=>["double("+a+") passes "+a+" to number.","return "+a+" * 2 gives "+a*2+"."]},
    {fields:[n("Shelf index",0,2,0)],run:([a])=>["books = [\"Atlas\", \"Poems\", \"History\"]","books["+a+"] gives "+["Atlas","Poems","History"][a]+"."]},
    {fields:[words("Text to convert","21")],run:([a])=>{const valid=/^[+-]?\d+$/.test(String(a).trim());return ["int() tries to convert the text.",valid?"Valid integer: "+Number(a):"ValueError: the except block handles it."];}}
  ],
  go:[
    {fields:[words("Message","Welcome")],run:([a])=>["Execution enters func main().","fmt.Println displays: "+a]},
    {fields:[n("Starting score",0,30,10)],run:([a])=>["score := "+a,"After score = score + 5, score is "+(a+5)+"."]},
    {fields:[n("Items",1,20,17),n("Group size",1,10,5)],run:([a,b])=>["items % groupSize = "+a+" % "+b,"Remainder: "+(a%b)]},
    {fields:[n("Level",0,10,3)],run:([a])=>["level >= 3 is "+(a>=3?"true":"false"),"The "+(a>=3?"if":"else")+" branch runs."]},
    {fields:[n("Lamp count",1,6,3)],run:([a])=>["for i := 1; i <= "+a+"; i++","Visits: "+Array.from({length:a},(_,i)=>i+1).join(", ")]},
    {fields:[n("Input number",0,20,6)],run:([a])=>["double("+a+") receives an int.","The returned value is "+(a*2)+"."]},
    {fields:[n("Slice index",0,2,1)],run:([a])=>["items := []string{\"Atlas\", \"Poems\", \"History\"}","items["+a+"] gives "+["Atlas","Poems","History"][a]+"."]},
    {fields:[n("Book power",1,20,7)],run:([a])=>["item := Artifact{Name: \"Atlas\", Power: "+a+"}","item.Power reads the field: "+a+"."]},
    {fields:[n("Updated score",0,30,12)],run:([a])=>["p := &score keeps the address of score.","After score = "+a+", *p reads "+a+"."]}
  ]
};
export function cleanProgress(raw,shelves){
  const result={python:{},go:{}};
  if(!raw||typeof raw!=="object")return result;
  for(const lang of ["python","go"])shelves[lang].forEach((s,i)=>{
    const v=raw[lang]?.[i];
    if(Number.isInteger(v)&&v>=0)result[lang][i]=Math.min(v,s.slides.length+3);
  });
  return result;
}
export function readingStageCount(shelf){return shelf.slides.length+3;}
export function finished(progress,lang,index,shelf){
  return (progress[lang]?.[index]||0)>=readingStageCount(shelf);
}
export function readProgress(storage,shelves){
  try{return cleanProgress(JSON.parse(storage.getItem(LIBRARY_KEY)||"null"),shelves);}
  catch{return cleanProgress(null,shelves);}
}
export function saveProgress(storage,progress){
  try{storage.setItem(LIBRARY_KEY,JSON.stringify(progress));return true;}catch{return false;}
}
export function runDemo(lang,index,values){
  const demo=demos[lang][index];
  const args=demo.fields.map((f,i)=>{
    if(f.type==="text")return String(values[i]??f.value).slice(0,60);
    const v=Number(values[i]);return Number.isFinite(v)?Math.min(f.max,Math.max(f.min,Math.round(v))):f.value;
  });
  return demo.run(args);
}
