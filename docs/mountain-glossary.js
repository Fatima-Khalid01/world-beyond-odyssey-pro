// Small, beginner-friendly explanations for the symbols in the reading volumes.
const common={
  "(":["Parentheses","Round brackets function ko di gayi values ya parameters ko group karti hain."],
  ")":null,
  "[":["Square brackets","Yeh list ya slice ki values, ya kisi item ka index dikhati hain."],
  "]":null,
  "{":["Braces","Go mein braces blocks aur records ko group karti hain. Python mein yeh dictionary ya set bhi bana sakti hain."],
  "}":null,
  ".":["Dot","Kisi object, type ya package ke andar maujood naam tak pohanchata hai."],
  "=":["Assignment","Right side ki value left side ke naam mein store hoti hai."],
  "==":["Equality","Dono values barabar hain ya nahi, yeh check hota hai."],
  "!=":["Not equal","Dono values alag hon to condition true hoti hai."],
  ">=":["Greater than or equal","Left value right se badi ya barabar ho to true."],
  "<=":["Less than or equal","Left value right se chhoti ya barabar ho to true."],
  "<":["Less than","Left value right se chhoti ho to true."],
  ">":["Greater than","Left value right se badi ho to true."],
  "+":["Addition","Numbers ko jorta hai. Text ke saath strings ko jor sakta hai."],
  "-":["Subtraction","Numbers mein se value ghataata hai."],
  "*":["Multiplication","Numbers ko multiply karta hai. Go pointer ke saath iska doosra matlab bhi hai."],
  "/":["Division","Ek value ko doosri se divide karta hai."],
  ":":["Colon","Python mein colon ke baad indented block aa sakta hai. Go mein iska matlab context par hai."],
  "\"text\"":["Text literal","Quotes ke andar likhe characters text ki value hain."],
  "if":["If","Condition true ho to iske block ki instructions chalti hain."],
  "else":["Else","Pehli condition false ho to yeh doosra raasta deta hai."],
  "for":["For","Ek kaam items ya counter ke mutabiq repeat karta hai."],
  "return":["Return","Function se result wapas bhejta hai."],
  "import":["Import","Doosre module ya package ke tools program mein laata hai."],
  "int":["Integer","Bina decimal ke whole number ki type."],
  "string":["String","Text ki type."],
  "str":["String","Python mein text ki type."],
  "true":["True","Condition ka haan wala result."],
  "false":["False","Condition ka nahi wala result."]
};
const python={
  "print":["print()","Di hui value screen ke output par dikhata hai."],
  "input":["input()","User se text leta hai aur jawab string ki shakal mein deta hai."],
  "def":["def","Naya reusable function define karta hai."],
  "while":["while","Condition true rehne tak block repeat karta hai."],
  "range":["range()","Numbers ki sequence deta hai. Aakhri stop value include nahi hoti."],
  "len":["len()","Collection mein items ya text mein characters ki ginti deta hai."],
  "int":["int()","Valid numeric text ko whole number mein convert kar sakta hai."],
  "float":["float()","Number ko decimal wali type mein convert kar sakta hai."],
  "append":["append()","List ke end par ek item add karta hai."],
  "upper":["upper()","Text ka uppercase version return karta hai."],
  "try":["try","Is block mein woh kaam rakhein jisme error aa sakta hai."],
  "except":["except","Matching error aaye to yeh block usay handle karta hai."],
  "with":["with","Resource ko block ke baad saaf tareeqe se release karta hai."],
  "class":["class","Objects banane ka template define karti hai."],
  "self":["self","Method ke andar current object ko refer karta hai."],
  "yield":["yield","Ek value deta hai aur generator ki state yaad rakhta hai."],
  "async":["async","Coroutine function define karne mein use hota hai."],
  "await":["await","Coroutine ke result ka intezar karte hue event loop ko doosre tasks ka mauqa deta hai."],
  "assert":["assert","Condition false ho to AssertionError raise karta hai."]
};
const go={
  "package":["package","Go file ka package name batata hai. Executable mein main package hota hai."],
  "main":["main","Executable ka main function program shuru karta hai."],
  "func":["func","Function ya method define karta hai."],
  "fmt":["fmt","Standard package jo formatted input aur output ke tools deta hai."],
  "Println":["Println()","Values ko output par dikhata hai aur nayi line shuru karta hai."],
  "Scan":["Scan()","Input se whitespace tak value read karta hai."],
  ":=":["Short declaration","Right side se type infer karke function ke andar variable declare karta hai."],
  "var":["var","Variable ko declare karta hai. Type bhi likh sakte hain."],
  "&":["Address","Variable ka address deta hai, jise pointer ki shakal mein use karte hain."],
  "<-":["Channel arrow","Channel ke left ya right side ke mutabiq value send ya receive hoti hai."],
  "switch":["switch","Matching case ka block chalata hai."],
  "case":["case","Switch ka ek possible raasta."],
  "default":["default","Koi case match na ho to yeh block chalta hai."],
  "struct":["struct","Related fields ko ek type mein group karta hai."],
  "interface":["interface","Required methods ka contract describe karta hai."],
  "defer":["defer","Call ko surrounding function ke return hone tak delay karta hai."],
  "go":["go","Function call ko goroutine mein start karta hai."],
  "chan":["chan","Typed values send aur receive karne ka channel type."],
  "make":["make()","Slice, map ya channel ko initialize karta hai."],
  "map":["map","Keys ko values se jorne wali type."],
  "nil":["nil","Kuch types ka zero value jo kisi initialized value ki kami dikhata hai."],
  "error":["error","Go mein error information dene ka interface type."],
  "float64":["float64","Decimal numbers ke liye floating-point type."],
  "append":["append()","Slice ke end par values jor kar updated slice return karta hai."]
};
export function lineTerms(line,lang){
  const tokens=String(line).match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|:=|==|!=|>=|<=|<-|[()[\]{}.=:+*/&<>-]/g)||[];
  const out=[],seen=new Set(),specific=lang==="go"?go:python;
  for(let token of tokens){
    if(token.startsWith('"')||token.startsWith("'"))token='"text"';
    const item=specific[token]||common[token];
    if(item&&!seen.has(item[0])){seen.add(item[0]);out.push(item);}
  }
  return out;
}
