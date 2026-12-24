// Odyssey Academy V3. Learning UI only: this file never compiles or executes learner code.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = $("learningStudio"), start = $("start");
  if (!root || !start) return;

  const C = {
    go:{name:"THE ROYAL KINGDOM",symbol:"♛",intro:"Learn programming from the very first instruction. Every concept gives you a new power in the kingdom.",units:[
      {title:"Your first Go program",place:"Founder's Courtyard",skill:"Program structure",story:"The courtyard lantern has gone dark. Help the royal scribe write the first program.",code:'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Welcome, adventurer!")\n}',slides:[
        ["What is a program?","Program instructions ka set hota hai. Computer un instructions ko order mein follow karta hai. Programming mein hum problem ko chhote steps mein todte hain.","1. Start\n2. Show a welcome message\n3. Finish","Program instructions hota hai; code un instructions ko language mein likhta hai."],
        ["Package main","Go file ke top par package declaration hoti hai. Executable program ke liye aam tor par package main use karte hain.","package main","Ye Go ko batata hai ke file kis package ka hissa hai."],
        ["Import fmt","Go standard library ke packages ready-made tools dete hain. fmt text print karne aur input/output ke liye common package hai.",'import "fmt"',"fmt package hai; Println uska function hai."],
        ["The main function","Executable program package main ke andar func main() se start hota hai. Curly braces function ka body show karti hain.","func main() {\n    // instructions go here\n}","func ka matlab function. main program ka entry point hai."],
        ["Print your first message","fmt.Println screen par text show karta hai aur new line add karta hai. Text double quotes mein likhte hain.",'fmt.Println("Welcome, adventurer!")',"Output hoga: Welcome, adventurer!"]
      ],game:"first-light",build:"Welcome sign: package main, fmt import aur main function ke andar do welcome messages print karne ka code draft likho.",starter:'package main\n\nimport "fmt"\n\nfunc main() {\n    // Write two welcome messages\n}',checks:["package main present ho","fmt import ho","func main() ho","Do fmt.Println statements hon"],quiz:[
        ["Executable Go program ki starting function ka naam kya hai?",["func start()","func main()","package main()","fmt.Println()"],1,"Executable Go program func main() se start hota hai."],
        ["fmt.Println ka kaam kya hai?",["Variable declare karna","Screen par text print karna","Loop start karna","Package create karna"],1,"fmt.Println output par text show karta hai aur newline add karta hai."]
      ]},
      {title:"Variables and data types",place:"Marble Exchange",skill:"Store information",story:"The traders have lost track of every gem. Give each piece of information a named place.",code:'score := 10\nplayerName := "Mira"\nactive := true\nscore = 15',slides:[
        ["A named box","Variable memory mein value store karne ka named place hai. Naam ke through baad mein value read ya update kar sakte hain.","score := 10\nplayerName := \"Mira\"","score naam hai; 10 uski value hai."],
        ["Declare with var","var se variable declare karte hain. Type explicitly likh sakte hain.","var coins int = 25\nvar player string = \"Mira\"","int whole numbers aur string text ke liye hota hai."],
        ["Short declaration :=","Function ke andar := variable banata hai aur value se type infer karta hai.","coins := 25\nplayer := \"Mira\"\nactive := true",":= new local variable declare karta hai."],
        ["Common data types","int whole number, float64 decimal, string text aur bool true/false store karta hai.","age := 21\nprice := 4.5\nname := \"Mira\"\nactive := true","Go statically typed language hai; har variable ki type hoti hai."],
        ["Update and constants","Existing variable ko update karne ke liye = use karo. const fixed value ke liye hota hai.","coins := 10\ncoins = 15\nconst maxEnergy = 100",":= declare karta hai, = existing value update karta hai."]
      ],game:"inventory",build:"Treasure profile: playerName, coins aur hasPotion ke variables banao aur teeno values print karne ka code draft likho.",starter:'package main\n\nimport "fmt"\n\nfunc main() {\n    // Create playerName, coins and hasPotion\n    // Print all three values\n}',checks:["playerName string ho","coins integer ho","hasPotion bool ho","Teeno values print hon"],quiz:[
        ["Naya local variable short syntax se kaise declare hota hai?",["==",":=","+=","=>"],1,":= variable declare karta hai aur type infer karta hai."],
        ["true ya false kis type ki values hain?",["string","int","bool","float64"],2,"bool logical true/false values represent karta hai."]
      ]},
      {title:"Input, output and operators",place:"Royal Treasury",skill:"Work with values",story:"The potion merchant needs a calculator. Combine ingredients and show the result.",code:'sun := 17\nmoon := 5\nfmt.Println(sun + moon)\nfmt.Println(sun % moon)',slides:[
        ["Show information","fmt.Print output deta hai; fmt.Println output ke baad newline lagata hai; fmt.Printf formatted output ke liye hota hai.","fmt.Print(\"Coins: \")\nfmt.Println(25)","%d formatted integer placeholder hai."],
        ["Arithmetic operators","+ add, - subtract, * multiply, / divide aur % remainder deta hai.","fmt.Println(7 + 2) // 9\nfmt.Println(17 % 5) // 2","17 % 5 mein 2 remainder bachta hai."],
        ["Integer division","Dono operands int hon to division integer result deta hai; decimal part drop hota hai.","fmt.Println(7 / 2) // 3\nfmt.Println(7.0 / 2.0) // 3.5","Data type calculation ka result affect karti hai."],
        ["Compare and combine","==, !=, >, <, >=, <= comparisons hain. &&, || aur ! logical operators hain.","coins := 12\nfmt.Println(coins >= 10) // true\nfmt.Println(coins == 5) // false","Comparison ka result bool hota hai."],
        ["Input ka idea","fmt.Scan input read kar sakta hai. Variable ka address & ke saath dete hain taa ke input us variable mein store ho.","var age int\nfmt.Scan(&age)\nfmt.Println(age)","&age address deta hai; pointers mein is concept ko detail se dekhenge."]
      ],game:"potion",build:"Potion calculator: do ingredient variables banao, total aur difference calculate karo aur result print karo.",starter:'package main\n\nimport "fmt"\n\nfunc main() {\n    sunDrops := 3\n    moonDrops := 4\n    // Calculate total and difference\n}',checks:["Dono ingredients variables hon","+ se total nikalo","- se difference nikalo","fmt.Println se result dikhao"],quiz:[
        ["17 % 5 ka result kya hai?",["2","3","5","12"],0,"% division ka remainder deta hai; 17 mein 5 ke baad 2 bachta hai."],
        ["Go mein && ka matlab kya hai?",["Koi ek condition true ho","Dono conditions true hon","Condition reverse ho","Values add hon"],1,"&& tab true hota hai jab left aur right dono true hon."]
      ]},
      {title:"Conditions and decisions",place:"Council Chamber",skill:"Choose a path",story:"The castle gate has one rule: only a prepared adventurer can enter.",code:'hasKey := true\nlevel := 3\nif hasKey && level >= 3 {\n    fmt.Println("Gate open")\n} else {\n    fmt.Println("Not yet")\n}',slides:[
        ["A condition is true or false","Condition ek expression hoti hai jo true ya false deti hai. Program result ke mutabiq path choose karta hai.","coins := 12\nready := coins >= 10","12 >= 10 true hai."],
        ["The if statement","if block tab run hota hai jab condition true ho. Go mein condition ke around parentheses nahi lagate; braces required hain.","if coins >= 10 {\n    fmt.Println(\"Gate open\")\n}","Curly braces if block ko define karti hain."],
        ["else and else if","else alternate path deta hai. else if multiple conditions ko order mein check karta hai.","if score >= 80 {\n    fmt.Println(\"Gold\")\n} else if score >= 50 {\n    fmt.Println(\"Silver\")\n} else {\n    fmt.Println(\"Retry\")\n}","Pehli true condition ka block run hota hai."],
        ["Combine conditions","&& ka matlab dono conditions true hon. || ka matlab kam az kam ek true ho. ! result ko reverse karta hai.","if hasKey && level >= 3 {\n    fmt.Println(\"Enter\")\n}","Gate ke liye key bhi aur level bhi required hain."],
        ["Dry-run the decision","Pehle variables ki values dekho, phir condition evaluate karo, phir decide karo kaunsa block chalega.","score := 78\nscore >= 80 // false\nscore >= 50 // true","78 par Gold nahi, Silver print hoga."]
      ],game:"smart-gate",build:"Smart gate: gate tab open ho jab hasKey true ho aur level 3 ya zyada ho. if/else draft likho.",starter:'hasKey := true\nlevel := 2\n\n// Check both requirements\n// Print Gate open or Keep exploring',checks:["hasKey bool ho","level numeric ho","&& se dono rules combine hon","if aur else paths hon"],quiz:[
        ["if condition false ho aur else available ho to kya hota hai?",["Dono run hote hain","else block run hota hai","Program crash hota hai","Loop start hota hai"],1,"if false hone par else alternate block run karta hai."],
        ["hasKey && level >= 3 kab true hoga?",["Sirf key ho","Sirf level 3 ho","Dono conditions true hon","Dono false hon"],2,"&& ke liye dono expressions true hona zaroori hai."]
      ]},
      {title:"Loops and repetition",place:"Mountain Pass",skill:"Repeat instructions",story:"Five lanterns need lighting. Teach the clockwork machine to repeat one action.",code:'for i := 1; i <= 3; i++ {\n    fmt.Println("Lantern", i)\n}',slides:[
        ["Why loops?","Loop instructions ko repeat karta hai. Jab task multiple times karna ho to copy-paste ke bajaye loop use karo.","Print 1\nPrint 2\nPrint 3","Loop repeated action ko ek pattern bana deta hai."],
        ["Go uses for","Counted loop mein initialization, condition aur update teen parts hote hain.","for i := 1; i <= 3; i++ {\n    fmt.Println(i)\n}","i := 1 start; i <= 3 condition; i++ har round ke baad 1 add karta hai."],
        ["Dry-run each round","Pehle condition check hoti hai, phir body run hoti hai, phir update. Condition false ho to loop stop.","i=1 → print 1 → i=2\ni=2 → print 2 → i=3\ni=3 → print 3 → i=4\ni=4 → stop","Output 1, 2, 3 hai. 4 print nahi hota."],
        ["Condition-only loop","for ko sirf condition ke saath bhi use kar sakte hain. Ye while-style loop jaisa hota hai.","energy := 3\nfor energy > 0 {\n    fmt.Println(energy)\n    energy--\n}","energy-- har round mein 1 subtract karta hai."],
        ["Repeat over a collection","range collection ke elements par loop chalata hai aur index/value deta hai.","items := []string{\"key\", \"map\"}\nfor index, item := range items {\n    fmt.Println(index, item)\n}","range ko slices ke lesson mein aur practice karenge."]
      ],game:"clockwork",build:"Lantern row: 1 se 5 tak count karne wala for loop draft likho.",starter:'for i := 1; i <= 5; i++ {\n    // Print the lantern number\n}',checks:["Loop 1 se start ho","Condition 5 tak allow kare","Har round i++ ho","Loop body number print kare"],quiz:[
        ["for i := 1; i <= 3; i++ kitni dafa run hota hai?",["2","3","4","Infinite"],1,"i ki values 1, 2, 3 hoti hain; i=4 par condition false."],
        ["Counter ko 1 se barhane ke liye kya use hota hai?",["i--","i++","i == 1","i := 0"],1,"i++ counter mein 1 add karta hai."]
      ]},
      {title:"Functions and returns",place:"Scribe's Hall",skill:"Reusable actions",story:"The royal scribe repeats the same spell. Turn it into one reusable function.",code:'func double(n int) int {\n    return n * 2\n}\n\nanswer := double(6)',slides:[
        ["A function is reusable","Function code ka named block hai. Ek dafa define karo aur zaroorat par call karo.","func greet() {\n    fmt.Println(\"Welcome\")\n}","Definition function banati hai; call usay run karta hai."],
        ["Parameters carry input","Parameter function ko input deta hai. Same function different values ke saath kaam kar sakta hai.","func greet(name string) {\n    fmt.Println(\"Hello\", name)\n}\ngreet(\"Mira\")","name parameter hai; Mira argument."],
        ["Return a result","Return type parameters ke baad aati hai. return result caller ko wapas bhejta hai.","func double(n int) int {\n    return n * 2\n}","double(6) ka result 12 hai."],
        ["Use the returned value","Returned result variable mein store ya further calculation mein use ho sakta hai.","total := double(6)\nfmt.Println(total)","Function result ko program ke next steps mein use kar sakte ho."]
      ],game:"spell",build:"double function banao jo integer input le aur uska double return kare.",starter:'func double(n int) int {\n    // Return the doubled value\n}\n\nanswer := double(8)',checks:["func keyword use ho","Parameter n int ho","Return type int ho","return n * 2 ho"],quiz:[
        ["Function parameter ka purpose kya hai?",["Function ko input dena","Program close karna","Variable delete karna","Loop repeat karna"],0,"Parameters function ko values receive karne dete hain."],
        ["double(6) agar n*2 return kare to result kya hoga?",["6","8","12","62"],2,"6 multiplied by 2 equals 12."]
      ]},
      {title:"Slices and maps",place:"Archive of Maps",skill:"Organize collections",story:"The archive has hundreds of artifacts. Store and find items without losing track.",code:'items := []string{"key", "map"}\nitems = append(items, "coin")\nstock := map[string]int{"coin": 15}',slides:[
        ["Arrays have fixed length","Array same type ke multiple values store karta hai. Uski length fixed hoti hai.","var scores [3]int\nscores[0] = 8","Index 0 se start hota hai."],
        ["Slices can grow","Slice flexible sequence hai. append se elements add kar sakte hain.","items := []string{\"key\", \"map\"}\nitems = append(items, \"coin\")","append updated slice return karta hai."],
        ["Read with range","range slice ke har element ka index aur value deta hai.","for i, item := range items {\n    fmt.Println(i, item)\n}","i index hai aur item current value."],
        ["Maps use keys","Map key ke through value find karta hai. Example item name ke against quantity.","stock := map[string]int{\"coin\": 15}\nfmt.Println(stock[\"coin\"])","map[string]int ka matlab string keys aur int values."]
      ],game:"archive",build:"Artifact catalogue: items ka slice aur quantities ka map banao, ek item append karo aur map se quantity read karo.",starter:'items := []string{"key", "map"}\nstock := map[string]int{"key": 2}\n\n// Add an item and a quantity',checks:["Slice []string se bane","append se item add ho","Map key-value store kare","Map lookup key se ho"],quiz:[
        ["Go slice mein item add karne ke liye kya use hota hai?",["push","append","insert","extend"],1,"append slice ke end par elements add karta hai."],
        ["Map kis tarah data store karta hai?",["Ordered values only","Key-value pairs","Only decimals","Repeated steps"],1,"Map keys ko values ke saath associate karta hai."]
      ]},
      {title:"Structs and methods",place:"Inventor's Atelier",skill:"Model real things",story:"The inventor wants each artifact to carry its own name and power.",code:'type Artifact struct {\n    Name string\n    Power int\n}\nitem := Artifact{Name: "Moon Key", Power: 7}',slides:[
        ["Why a struct?","Struct related fields ko ek custom data type mein group karta hai.","type Artifact struct {\n    Name string\n    Power int\n}","Struct blueprint hai jo fields define karta hai."],
        ["Create a value","Struct define hone ke baad uska value create karke fields set kar sakte ho.","item := Artifact{Name: \"Moon Key\", Power: 7}","item ek Artifact value hai."],
        ["Read fields","Dot notation se field access karte hain.","fmt.Println(item.Name)\nfmt.Println(item.Power)","Name aur Power struct ke fields hain."],
        ["Methods add behavior","Method function jaisa hota hai lekin receiver ke saath type se attach hota hai.","func (a Artifact) Describe() {\n    fmt.Println(a.Name, a.Power)\n}","Fields data hain; methods behavior."]
      ],game:"character",build:"Player struct mein Name aur Level fields banao. Mira level 3 ka player create karo.",starter:'type Player struct {\n    // Add fields here\n}\nhero := Player{\n    // Add values here\n}',checks:["Player struct define ho","Name string ho","Level int ho","hero value create ho"],quiz:[
        ["Struct ka main purpose kya hai?",["Loop chalana","Related fields group karna","Code compile karna","Only strings store karna"],1,"Struct related data ko custom type mein group karta hai."],
        ["Go method kis cheez ke saath associated hota hai?",["Receiver type","HTML page","Only loop","Import path"],0,"Method declaration ka receiver method ko type se attach karta hai."]
      ]},
      {title:"Pointers, interfaces and errors",place:"Grand Citadel",skill:"Next-level Go",story:"The citadel's systems are connected. Learn how Go describes behavior and reports problems.",code:'value, err := doWork()\nif err != nil {\n    fmt.Println(err)\n    return\n}\nfmt.Println(value)',slides:[
        ["Pointers show an address","Pointer memory address store karta hai. & variable ka address deta hai aur * pointer ke through value access karta hai.","score := 10\np := &score\nfmt.Println(*p)","Pointers ko values aur variables clear hone ke baad seekhna easier hai."],
        ["Interfaces describe behavior","Interface methods ka set define karta hai. Required methods implement karne wali type interface satisfy karti hai.","type Speaker interface {\n    Speak() string\n}","Interface batata hai object kya kar sakta hai."],
        ["Errors are values","Go functions aksar result ke saath error return karte hain. err != nil ka matlab error value present hai.","value, err := doWork()\nif err != nil {\n    fmt.Println(err)\n    return\n}","nil ka matlab yahan error nahi mila."],
        ["Build in layers","Pehle variables, decisions, loops aur functions practice mein strong karo; phir advanced topics easy honge.","Learn → Experiment → Practice\n→ Build → Review","Ratta nahi; examples aur projects se understanding banao."]
      ],game:"safety",build:"Safe operation: function result ke baad error check karo. Error ho to message print karke return karo.",starter:'value, err := doWork()\n\n// Check err before using value',checks:["err != nil condition ho","Error message print ho","Error case mein return ho","Success path mein value use ho"],quiz:[
        ["&score Go mein kya deta hai?",["score ka memory address","score ka type","score ka text","score delete karta hai"],0,"& operator variable ka address deta hai."],
        ["err != nil ka matlab kya hai?",["No error","Error value present hai","Program compile ho gaya","Empty string"],1,"nil error absent hone ko show karta hai; err != nil error check karta hai."]
      ]}
    ]},
    python:{name:"THE EMERALD GROVE",symbol:"❀",intro:"Strengthen your Python foundations with forest mysteries, friendly experiments and small coding missions.",units:[
      {title:"Your first Python program",place:"Whispering Village",skill:"Instructions and output",story:"The village notice board is blank. Write the first message that welcomes every traveller.",code:'print("Welcome to the Emerald Grove!")',slides:[
        ["A program is a set of steps","Program instructions ka set hai. Python unhein order mein follow karta hai.","print(\"Hello, world!\")","Code ko top-to-bottom read kiya jata hai."],
        ["print() shows output","print() screen par information show karta hai. Text quotes mein likho.","print(\"Welcome, Mira!\")\nprint(2026)","Text quotes mein hota hai; number quotes ke baghair likh sakte ho."],
        ["Comments are notes","# se start hone wali line comment hoti hai. Python usay execute nahi karta.","# Welcome the player\nprint(\"Welcome!\")","Comments programmer ke liye notes hain."],
        ["Read errors calmly","Syntax error tab aata hai jab code ka grammar theek na ho—jaise missing quote ya bracket.","print(\"Hello\")","Error ko clue samjho; line aur message check karo."]
      ],game:"first-light",build:"Do print statements likho: pehli traveller ka naam aur doosri welcome message.",starter:'# Your welcome card\nprint("Mira")\n# Add a second message',checks:["print() use ho","Text quotes mein ho","Do output lines hon"],quiz:[
        ["Python mein output display karne ke liye kya use hota hai?",["show()","print()","echo()","display"],1,"print() Python ka built-in output function hai."],
        ["Python comment kis symbol se start hota hai?",["//","#","<!--","**"],1,"# ke baad wali text comment hoti hai."]
      ]},
      {title:"Variables and data types",place:"Crystal River",skill:"Store information",story:"Remember traveller names, crystal counts and whether a lantern is lit.",code:'name = "Mira"\ncrystals = 12\nactive = True',slides:[
        ["Named storage","Variable ek naam hai jiske through stored value access karte hain. Python mein assignment ke liye = use hota hai.","name = \"Mira\"\ncrystals = 12","Python mein variable create karne se pehle type declare nahi karni hoti."],
        ["Common data types","int whole number, float decimal, str text aur bool True/False values ke liye hotay hain.","age = 21\nprice = 4.5\nname = \"Mira\"\nactive = True","Python type automatically infer karta hai."],
        ["Update a value","Same variable ko new value assign karke update kar sakte ho. = assignment hai aur == comparison.","coins = 10\ncoins = 15\nprint(coins)","Assignment value store karta hai."],
        ["Convert when needed","int(), float() aur str() values convert karte hain jab conversion valid ho.","age_text = \"21\"\nage = int(age_text)\nprint(age + 1)","input() text deta hai; numbers ke liye conversion useful hai."]
      ],game:"inventory",build:"Name, age aur active status variables mein store karo aur print karo.",starter:'name = "Mira"\nage = 21\nactive = True\n# Print these values',checks:["Name string ho","Age integer ho","Active bool ho","Teeno values print hon"],quiz:[
        ["Python mein text ka data type kya hota hai?",["int","float","str","bool"],2,"str text/string values represent karta hai."],
        ["Python variable ko assign karne ke liye kya use hota hai?",["=","==",":=","!="],0,"= assignment hai; == equality comparison karta hai."]
      ]},
      {title:"Input, output and operators",place:"Market of Many Things",skill:"Calculate values",story:"The market merchant needs help calculating prices, change and potion quantities.",code:'price = 7\nquantity = 3\ntotal = price * quantity\nprint(total)',slides:[
        ["Ask for information","input() user se text read karta hai. Number chahiye to int() ya float() se convert karo.","name = input(\"Your name: \")\nage = int(input(\"Your age: \"))","input() ka result string hota hai."],
        ["Display a result","print() values show karta hai. f-string se text ke andar values add kar sakte ho.","coins = 12\nprint(f\"You have {coins} coins\")","f-string ke braces mein variable likhte hain."],
        ["Math operators","+ add, - subtract, * multiply, / division, // floor division aur % remainder deta hai.","print(7 / 2)  # 3.5\nprint(7 // 2) # 3\nprint(17 % 5) # 2","/ decimal division; // floor division."],
        ["Compare and combine","==, !=, >, <, >=, <= comparisons hain. and, or, not logical operators hain.","coins = 12\nprint(coins >= 10)\nprint(coins > 5 and coins < 20)","Boolean values True aur False capital letters se likhte hain."]
      ],game:"potion",build:"Price aur quantity se total calculate karo aur item name ke saath receipt print karo.",starter:'item = "Crystal"\nprice = 7\nquantity = 3\n# Calculate total\n# Print a small receipt',checks:["Price aur quantity numeric hon","* se total calculate ho","print() output de"],quiz:[
        ["input() ka result kis type ka hota hai?",["int","float","string","bool"],2,"input() typed information ko string ke form mein return karta hai."],
        ["17 % 5 ka result kya hai?",["2","3","3.4","5"],0,"% remainder deta hai; 17 mein 5 ke baad 2 bachta hai."]
      ]},
      {title:"Conditions and decisions",place:"Lantern Forest",skill:"Choose a path",story:"The forest path opens only for travellers who carry a map and enough energy.",code:'has_map = True\nenergy = 8\nif has_map and energy >= 5:\n    print("Enter")\nelse:\n    print("Prepare first")',slides:[
        ["A condition is True or False","Comparison expression Boolean result deti hai. Program us result ke mutabiq decision le sakta hai.","energy = 8\nready = energy >= 5","ready ki value True hogi."],
        ["if and indentation","if ke baad condition likhte hain. Colon block start karta hai aur indentation block define karti hai.","if energy >= 5:\n    print(\"Path open\")","Python mein indentation syntax ka part hai."],
        ["elif and else","elif another condition test karta hai. else tab run hota hai jab pehle conditions true na hon.","if score >= 80:\n    print(\"Gold\")\nelif score >= 50:\n    print(\"Silver\")\nelse:\n    print(\"Retry\")","Conditions top-to-bottom check hoti hain."],
        ["and, or and not","and ke liye dono true, or ke liye kam az kam ek true, not Boolean result reverse karta hai.","if has_map and energy >= 5:\n    print(\"Enter\")","Real-life rules ko chhoti conditions mein divide karo."]
      ],game:"smart-gate",build:"Path tab open ho jab has_map True ho aur energy 5 ya zyada ho.",starter:'has_map = True\nenergy = 4\n# Write an if/else rule\n# Print Enter or Prepare first',checks:["has_map bool ho","energy numeric ho","and se rules combine hon","if/else output dein"],quiz:[
        ["Python if statement ke baad block start karne ke liye kya lagta hai?",["; ",":",",","->"],1,"Colon if header ke baad aata hai; indented block follow karta hai."],
        ["and operator kab True hota hai?",["Dono conditions True hon","Sirf left True ho","Dono False hon","Hamesha"],0,"and tabhi True hota hai jab dono operands True hon."]
      ]},
      {title:"Loops and repetition",place:"Waterfall Steps",skill:"Repeat actions",story:"Light every waterfall lamp with one repeatable instruction instead of writing it many times.",code:'for lamp in range(1, 4):\n    print("Light", lamp)',slides:[
        ["Why loops?","Loop repeated task automatically karta hai. Code shorter aur easier to update hota hai.","for step in range(3):\n    print(step)","Body har round mein repeat hoti hai."],
        ["for and range()","for sequence ke har item par chalta hai. range(3) values 0, 1, 2 deta hai; stop value include nahi hoti.","for step in range(3):\n    print(step)","range(3) mein total three values hain."],
        ["while loop","while tab tak repeat hota hai jab tak condition True ho. Condition update karna zaroori hai.","energy = 3\nwhile energy > 0:\n    print(energy)\n    energy -= 1","Energy zero par condition False ho jati hai."],
        ["break and continue","break current loop stop karta hai. continue current round skip karke next round par chala jata hai.","for n in range(5):\n    if n == 3:\n        break\n    print(n)","break loop ko end karta hai."]
      ],game:"clockwork",build:"for aur range use karke 1 se 5 tak lamp numbers print karo.",starter:'for lamp in range(1, 6):\n    # Print lamp number',checks:["for loop use ho","range stop 6 ho","Loop body lamp print kare"],quiz:[
        ["range(4) kaunsi values deta hai?",["1, 2, 3, 4","0, 1, 2, 3","0, 1, 2, 3, 4","1, 2, 3"],1,"range(4) zero se start aur 4 se pehle stop hota hai."],
        ["while loop ko stop karne ke liye kya zaroori hai?",["Condition never change ho","Condition eventually False ho","print remove ho","Variable string ho"],1,"while loop condition False hone par stop hota hai."]
      ]},
      {title:"Functions and returns",place:"Inventor's Workshop",skill:"Reusable actions",story:"Turn the inventor's repeated recipe into one reusable function.",code:'def double(number):\n    return number * 2\n\nprint(double(6))',slides:[
        ["Define a function","def keyword function define karta hai. Indented lines function body hoti hain.","def greet():\n    print(\"Welcome\")","Definition function banati hai; call function run karta hai."],
        ["Parameters and arguments","Parameter definition mein input ka naam hai. Argument actual value hai jo call mein pass hoti hai.","def greet(name):\n    print(\"Hello\", name)\ngreet(\"Mira\")","name parameter hai; Mira argument."],
        ["Return a value","return function se result wapas bhejta hai. Result variable mein store kar sakte ho.","def double(number):\n    return number * 2\nanswer = double(6)","return value deta hai; print sirf output display karta hai."],
        ["Organize with functions","Bari problem ko small named functions mein divide karo. Har function ek clear responsibility rakhe.","def total(price, quantity):\n    return price * quantity","Small functions ko understand aur test karna easy hota hai."]
      ],game:"spell",build:"total function banao jo price aur quantity le aur multiplication return kare.",starter:'def total(price, quantity):\n    # Return the total\nanswer = total(7, 3)',checks:["def keyword use ho","Do parameters hon","return use ho","Function call ho"],quiz:[
        ["Python function define karne ka keyword kya hai?",["func","function","def","return"],2,"def Python function definition start karta hai."],
        ["return ka purpose kya hai?",["Result caller ko dena","Screen par print karna","Loop repeat karna","Variable delete karna"],0,"return function se value caller ko wapas deta hai."]
      ]},
      {title:"Lists and dictionaries",place:"Ancient Library",skill:"Organize many values",story:"The library needs to store many books and quickly find each owner.",code:'books = ["Go Basics", "Python Stories"]\nowners = {"Go Basics": "Mira"}\nprint(owners["Go Basics"])',slides:[
        ["Lists keep ordered items","List ordered aur changeable collection hai. Index zero se start hota hai.","items = [\"key\", \"map\", \"coin\"]\nprint(items[0])","items[0] first element deta hai."],
        ["Add and remove","append() list ke end par item add karta hai; remove() matching value remove karta hai.","items.append(\"potion\")\nitems.remove(\"map\")","List ki values update ho sakti hain."],
        ["Tuples and sets","Tuple ordered lekin immutable hota hai. Set unique values rakhta hai; duplicates collapse ho jate hain.","fixed = (4, 7)\nunique = {2, 2, 3}","Empty set set() se banta hai."],
        ["Dictionaries use keys","Dictionary key-value pairs store karti hai. Key se matching value lookup hoti hai.","player = {\"name\": \"Mira\", \"level\": 3}\nprint(player[\"name\"])","Dictionary key se value find karti hai."]
      ],game:"archive",build:"Books ki list banao aur dictionary mein book title ke against owner store karo.",starter:'books = ["Go Basics", "Python Stories"]\nowners = {"Go Basics": "Mira"}\n# Add a new book and owner',checks:["List books store kare","append se title add ho","Dictionary key-value pair store kare","Key se owner lookup ho"],quiz:[
        ["Python list ka first index kya hai?",["0","1","-1","2"],0,"Python sequence indexing zero se start hoti hai."],
        ["Dictionary kis form mein data store karti hai?",["Unique values only","Key-value pairs","Only ordered numbers","Functions"],1,"Dictionary har key ko corresponding value ke saath map karti hai."]
      ]},
      {title:"Errors, files and next steps",place:"Royal Observatory",skill:"Write resilient programs",story:"The observatory notebook sometimes contains missing or invalid information. Handle it safely.",code:'try:\n    age = int("21")\nexcept ValueError:\n    print("Enter a whole number")',slides:[
        ["Errors are clues","Syntax errors grammar se related hote hain; runtime errors program ke chalne ke waqt aa sakte hain.","age = int(\"twenty\")\n# ValueError","Error message mein issue ki type dekho."],
        ["Handle exceptions","try mein risky code aur except mein matching error ka response likhte hain.","try:\n    age = int(\"twenty\")\nexcept ValueError:\n    print(\"Enter a number\")","Exception ko safely handle karo; silently ignore mat karo."],
        ["Read a file","with open file open karta hai. r read aur w write mode hota hai.","with open(\"notes.txt\", \"r\") as file:\n    text = file.read()","with block complete hone par file safely close hoti hai."],
        ["Keep building","Ab variables, conditions, loops, functions aur collections ko small projects mein combine karo.","Plan → Write → Review → Improve","Practice aur projects se understanding strong hoti hai."]
      ],game:"safety",build:"try/except draft banao jo text ko int mein convert kare aur invalid value par helpful message show kare.",starter:'value = "21"\n# Write try/except\n# Convert to int and handle ValueError',checks:["try block ho","int() conversion ho","except ValueError ho","Helpful message ho"],quiz:[
        ["Python mein ValueError handle karne ke liye kya use hota hai?",["if only","except ValueError","for loop","return"],1,"except ValueError matching conversion error handle karta hai."],
        ["with open(...) ka faida kya hai?",["File automatically close hoti hai","File delete hoti hai","Code compile hota hai","Variable global hota hai"],0,"with context manager block ke baad file close karta hai."]
      ]}
    ]}
  };

  const gameNames={"first-light":"First Light","inventory":"Treasure Inventory","potion":"Potion Mixer","smart-gate":"Smart Gate","clockwork":"Clockwork Lanterns","spell":"Spell Workshop","archive":"Artifact Archive","character":"Adventurer Builder","safety":"Safety Station"};
  const STORE="odyssey-learning-academy-v4";
  let lang="go", index=0, tab="learn", slide=0, quiz=0;
  let state={done:{go:[],python:[]},xp:{go:0,python:0},games:{go:[],python:[]},drafts:{}};
  try{const old=JSON.parse(localStorage.getItem(STORE)||"null");if(old)state=Object.assign(state,old);}catch(e){}
  ["go","python"].forEach(k=>{state.done[k]=Array.isArray(state.done[k])?state.done[k]:[];state.games[k]=Array.isArray(state.games[k])?state.games[k]:[];state.xp[k]=Number(state.xp[k])||0;});
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(state));}catch(e){}};
  const c=()=>C[lang],u=()=>c().units[index],isDone=i=>state.done[lang].includes(i),canOpen=i=>i===0||isDone(i-1);
  const leave=()=>{root.hidden=true;start.hidden=false;};

  function renderMap(){
    start.hidden=true;
    const units=c().units, finished=state.done[lang].length;
    root.hidden=false;
    root.innerHTML='<div class="academy-shell"><header class="academy-top"><div><div class="academy-eyebrow">THE WORLD BEYOND · LEARNING ACADEMY</div><div class="academy-brand">ODYSSEY <span>ACADEMY</span></div></div><nav><button class="academy-exit" data-open-library="'+lang+'">Enter 3D library</button> <button class="academy-exit" id="academyExit">← Back to worlds</button></nav></header>'+
      '<section class="academy-hero '+lang+'"><div><div class="academy-eyebrow">YOUR LEARNING ADVENTURE</div><h1>'+(lang==="go"?"The Royal Kingdom":"The Emerald Grove")+'</h1><p>'+esc(c().intro)+'</p><div class="academy-stats"><div><b>'+finished+'/'+units.length+'</b><span>LESSONS MASTERED</span></div><div><b>'+state.xp[lang]+'</b><span>XP EARNED</span></div><div><b>'+state.games[lang].length+'</b><span>MINI-GAMES CLEARED</span></div></div></div><div class="academy-hero-art">'+c().symbol+'<span>✦</span></div></section>'+
      '<div class="academy-map-head"><div><div class="academy-eyebrow">CHOOSE YOUR NEXT DISCOVERY</div><h2>Your curriculum map</h2><p>Learn, experiment, play, solve and build — one concept at a time.</p></div><div class="academy-switch"><button data-lang="go" class="'+(lang==="go"?"active":"")+'">♛ Go Kingdom</button><button data-lang="python" class="'+(lang==="python"?"active":"")+'">❀ Python Grove</button></div></div>'+
      '<div class="academy-progress"><i style="width:'+Math.round(finished/units.length*100)+'%"></i></div><div class="academy-map-grid">'+units.map((x,i)=>'<button class="academy-unit '+(isDone(i)?"completed":canOpen(i)?"available":"locked")+'" data-unit="'+i+'" '+(!canOpen(i)?"disabled":"")+'><span class="academy-unit-number">'+(isDone(i)?"✓":String(i+1).padStart(2,"0"))+'</span><span class="academy-unit-copy"><b>'+esc(x.place)+'</b><strong>'+esc(x.title)+'</strong><small>'+esc(x.skill)+'</small></span><span class="academy-unit-state">'+(isDone(i)?"MASTERED":canOpen(i)?"ENTER REGION":"LOCKED")+'</span></button>').join("")+'</div>'+
      '<footer class="academy-footer"><span>LEARN</span>→<span>EXPERIMENT</span>→<span>PLAY</span>→<span>SOLVE</span>→<span>BUILD</span></footer></div>';
    $("academyExit").onclick=leave;
    root.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{lang=b.dataset.lang;index=0;renderMap();});
    root.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>{index=Number(b.dataset.unit);tab="learn";slide=0;quiz=0;renderLesson();});
  }

  function renderLesson(){
    const x=u();
    root.hidden=false;
    root.innerHTML='<div class="academy-shell academy-lesson-shell"><header class="academy-top"><button class="academy-exit" id="lessonMap">← Curriculum map</button><div class="academy-eyebrow">'+c().name+' · REGION '+String(index+1).padStart(2,"0")+'</div><nav><button class="academy-exit" data-open-library="'+lang+'">Enter 3D library</button> <button class="academy-exit" id="lessonExit">Exit academy</button></nav></header>'+
      '<section class="academy-lesson-title"><div><div class="academy-eyebrow">'+esc(x.place)+'</div><h1>'+esc(x.title)+'</h1><p>'+esc(x.story)+'</p></div><div class="academy-lesson-emblem">'+c().symbol+'</div></section>'+
      '<nav class="academy-tabs"><button data-tab="learn">01 · Learn</button><button data-tab="experiment">02 · Experiment</button><button data-tab="play">03 · Mini-game</button><button data-tab="solve">04 · Solve</button><button data-tab="build">05 · Build</button></nav>'+
      '<main id="academyPanel" class="academy-panel"></main><footer class="academy-lesson-bottom"><button class="academy-secondary" id="prevRegion" '+(index===0?"disabled":"")+'>← Previous region</button><span>'+(isDone(index)?"✦ Lesson mastered":"Pass the mastery check to unlock the next region.")+'</span><button class="academy-primary" id="nextRegion">'+(index===c().units.length-1?"Curriculum map →":"Next region →")+'</button></footer></div>';
    $("lessonMap").onclick=renderMap;$("lessonExit").onclick=leave;
    $("prevRegion").onclick=()=>{if(index>0&&canOpen(index-1)){index--;slide=0;quiz=0;renderLesson();}};
    $("nextRegion").onclick=()=>{if(index<c().units.length-1&&canOpen(index+1)){index++;slide=0;quiz=0;tab="learn";renderLesson();}else renderMap();};
    root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderTab();});
    renderTab();
  }
  function renderTab(){
    root.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
    const panel=$("academyPanel");if(!panel)return;
    if(tab==="learn")renderLearn(panel);
    if(tab==="experiment")renderEditor(panel,false);
    if(tab==="play")renderGame(panel);
    if(tab==="solve")renderQuiz(panel);
    if(tab==="build")renderEditor(panel,true);
  }
  function renderLearn(panel){
    const x=u(),s=x.slides[slide];
    panel.innerHTML='<div class="academy-slide-layout"><aside class="academy-slide-rail"><div class="academy-eyebrow">LESSON SLIDES</div><h3>'+esc(x.skill)+'</h3><p>Ek waqt mein ek concept. Samajh kar next par jao.</p><div class="academy-slide-list">'+x.slides.map((a,i)=>'<button data-slide="'+i+'" class="'+(i===slide?"active":"")+'"><span>'+String(i+1).padStart(2,"0")+'</span>'+esc(a[0])+'</button>').join("")+'</div></aside>'+
      '<article class="academy-slide"><div class="academy-slide-top"><span class="academy-eyebrow">CONCEPT '+(slide+1)+' / '+x.slides.length+'</span><span class="academy-slide-tag">'+lang.toUpperCase()+' LANGUAGE</span></div><h2>'+esc(s[0])+'</h2><p class="academy-slide-body">'+esc(s[1])+'</p><div class="academy-code-card"><div><span>EXAMPLE CODE</span><span>'+lang.toUpperCase()+'</span></div><pre>'+esc(s[2])+'</pre></div><div class="academy-tip"><b>✦ REMEMBER</b><p>'+esc(s[3])+'</p></div><div class="academy-slide-controls"><button class="academy-secondary" id="slidePrev" '+(slide===0?"disabled":"")+'>← Previous</button><span class="academy-slide-count">'+(slide+1)+' / '+x.slides.length+'</span><button class="academy-primary" id="slideNext">'+(slide===x.slides.length-1?"Continue to experiment →":"Next concept →")+'</button></div></article></div>';
    panel.querySelectorAll("[data-slide]").forEach(b=>b.onclick=()=>{slide=Number(b.dataset.slide);renderTab();});
    $("slidePrev").onclick=()=>{slide=Math.max(0,slide-1);renderTab();};
    $("slideNext").onclick=()=>{if(slide<x.slides.length-1){slide++;renderTab();}else{tab="experiment";renderTab();}};
  }
  function keyFor(build){return lang+":"+u().title+(build?":build":":experiment");}
  function renderEditor(panel,build){
    const x=u(),initial=build?x.starter:x.code,k=keyFor(build),draft=state.drafts[k]||initial;
    panel.innerHTML='<div class="academy-workspace"><section class="academy-work-copy"><div class="academy-eyebrow">'+(build?"MINI PROJECT":"SAFE EXPERIMENT")+'</div><h2>'+(build?"Build it yourself":"Change the example")+'</h2><p>'+(build?esc(x.build):"Code ko edit karo, variables change karo aur apne words mein example improve karo.")+'</p>'+(build?'<div class="academy-checks"><b>Project checklist</b>'+x.checks.map(t=>'<span>◇ '+esc(t)+'</span>').join("")+'</div>':'<div class="academy-tip"><b>Experiment idea</b><p>Ek value change karo aur explain karo ke program ka behavior kyun badlega.</p></div>')+'<div class="academy-api-note"><b>AI CODE REVIEW</b><span id="aiStatus">AI endpoint abhi connect nahi hai. Tumhara code sirf is browser mein rahega.</span></div></section><section class="academy-editor-wrap"><div class="academy-editor-head"><span>✦ YOUR CODE DRAFT</span><span>'+lang.toUpperCase()+'</span></div><textarea id="academyCodeDraft" spellcheck="false" autocomplete="off">'+esc(draft)+'</textarea><div class="academy-editor-actions"><button class="academy-secondary" id="saveDraft">Save draft</button><button class="academy-primary" id="askAI">Ask AI to review</button></div><p class="academy-editor-foot">No compiler · No code execution · Saved locally in this browser</p></section></div>';
    $("saveDraft").onclick=()=>{state.drafts[k]=$("academyCodeDraft").value;save();$("aiStatus").textContent="Draft saved locally. Nothing was executed or uploaded.";};
    $("askAI").onclick=()=>askReview(x,build);
  }
  async function askReview(x,build){
    const status=$("aiStatus"),endpoint=window.ODYSSEY_AI_REVIEW_ENDPOINT,code=$("academyCodeDraft").value;
    if(!endpoint){status.textContent="AI review abhi configured nahi hai. Secure backend endpoint connect hone ke baad yahan code analysis aur hints milenge. API key frontend mein nahi rakhenge.";return;}
    status.textContent="AI reviewer ko draft bheja ja raha hai…";
    try{
      const res=await fetch(endpoint,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({language:lang,lesson:x.title,goal:build?x.build:"Review this beginner code draft and give a hint, not a full solution.",code,level:"beginner",reviewOnly:true,doNotExecute:true})});
      if(!res.ok)throw new Error("Review request failed ("+res.status+")");
      const data=await res.json();status.textContent=String(data.feedback||data.review||data.message||"Review received, but feedback text was empty.");
    }catch(e){status.textContent="AI review connect nahi ho saka: "+e.message+". Draft browser mein safe hai.";}
  }
  function completedGame(){
    if(!state.games[lang].includes(u().title)){state.games[lang].push(u().title);state.xp[lang]+=25;save();}
  }
  function renderGame(panel){
    const x=u(),g=x.game,already=state.games[lang].includes(x.title);
    let html="";
    if(g==="first-light"&&lang==="go")html='<div class="academy-game-fields"><label>First line<select id="g1"><option value="">Choose…</option><option>package main</option><option>func main()</option></select></label><label>Second line<select id="g2"><option value="">Choose…</option><option>import fmt</option><option>func main()</option></select></label><label>Inside main<select id="g3"><option value="">Choose…</option><option>fmt.Println()</option><option>package main</option></select></label></div><button id="gameCheck" class="academy-primary">Light the lantern</button>';
    else if(g==="first-light")html='<div class="academy-game-fields"><label>Show a message<select id="g1"><option value="">Choose…</option><option value="print">print("Welcome!")</option><option value="fmt">fmt.Println("Welcome!")</option><option value="echo">echo("Welcome!")</option></select></label><label>Write a comment<select id="g2"><option value="">Choose…</option><option value="#"># note for the coder</option><option value="//">// note for the coder</option><option value="--">-- note for the coder</option></select></label></div><button id="gameCheck" class="academy-primary">Light the welcome lantern</button>';
    else if(g==="inventory")html='<div class="academy-game-fields"><label>Item name<input id="gName" placeholder="Moon crystal"></label><label>Quantity<input id="gQty" type="number" value="3" min="1"></label></div><button id="gameAdd" class="academy-primary">Store item</button><div id="inventoryBox" class="academy-inventory">Inventory is empty</div>';
    else if(g==="potion")html='<div class="academy-game-fields"><label>Sun drops<input id="gA" type="number" value="3"></label><label>Moon drops<input id="gB" type="number" value="4"></label><label>Operation<select id="gOp"><option value="+">Add (+)</option><option value="-">Subtract (-)</option><option value="*">Multiply (*)</option></select></label></div><button id="gameCheck" class="academy-primary">Brew potion</button>';
    else if(g==="smart-gate")html='<div class="academy-game-fields"><label>Have the key?<select id="gKey"><option value="no">No</option><option value="yes">Yes</option></select></label><label>Player level<input id="gLevel" type="number" value="2" min="1"></label></div><button id="gameCheck" class="academy-primary">Test the gate</button><div id="gameResult" class="academy-game-result">🔒 Gate locked</div>';
    else if(g==="clockwork")html='<div id="lanterns" class="academy-lanterns">'+[1,2,3,4,5].map(n=>'<span>○<small>'+n+'</small></span>').join("")+'</div><button id="gameCycle" class="academy-primary">Run the loop</button>';
    else if(g==="spell")html='<div class="academy-game-fields"><label>Input power<input id="gPower" type="number" value="6"></label></div><button id="gameCheck" class="academy-primary">Cast spell</button><div id="gameResult" class="academy-game-result">Spell is ready</div>';
    else if(g==="archive")html='<div class="academy-archive"><span>moonKey → 4</span><span>sunCoin → 12</span><span>mapScroll → 1</span></div><div class="academy-game-fields"><label>Search key<select id="gSearch"><option value="">Choose…</option><option>moonKey</option><option>sunCoin</option><option>mapScroll</option></select></label></div><button id="gameCheck" class="academy-primary">Look up value</button>';
    else if(g==="character")html='<div class="academy-game-fields"><label>Name<input id="gName" value="Mira"></label><label>Level<input id="gQty" type="number" value="3" min="1"></label></div><button id="gameCheck" class="academy-primary">Create adventurer</button><div id="gameResult" class="academy-game-result">No adventurer yet</div>';
    else html='<div class="academy-game-fields"><label>Operation result<select id="gError"><option value="ok">Operation succeeded</option><option value="error">Operation returned an error</option></select></label></div><button id="gameCheck" class="academy-primary">Handle result</button><div id="gameResult" class="academy-game-result">Waiting for a result</div>';
    panel.innerHTML='<div class="academy-play-layout"><section><div class="academy-eyebrow">PLAY TO UNDERSTAND</div><h2>'+esc(g.replace(/-/g," "))+'</h2><p>Is mini-game mein concept ko experience karo. Ye Go/Python code execute nahi karta; sirf idea ko interactive banata hai.</p><div class="academy-game-steps"><span>01 · Read the rule</span><span>02 · Try the mechanic</span><span>03 · Notice the result</span></div></section><section class="academy-game-box"><div class="academy-game-icon">✦</div><h3>'+esc(g.toUpperCase())+'</h3>'+html+'<p id="gameFeedback" aria-live="polite"></p>'+(already?'<div class="academy-play-complete">Mini-game cleared · 25 XP earned</div>':'')+'</section></div>';
    const feedback=msg=>{$("gameFeedback").textContent=msg;};
    if(g==="first-light")$("gameCheck").onclick=()=>{
      const ok=lang==="go"
        ? $("g1").value==="package main"&&$("g2").value==="import fmt"&&$("g3").value==="fmt.Println()"
        : $("g1").value==="print"&&$("g2").value==="#";
      if(ok){completedGame();feedback(lang==="go"?"Lantern restored! Package, import aur main function ka order samajh aa gaya.":"Welcome lantern lit! print() output deta hai aur # comment start karta hai.");}
      else feedback(lang==="go"?"Order dobara dekho: package → import → main ke andar output.":"Python mein print() output aur # comment ke liye use hota hai.");
    };
    if(g==="inventory")$("gameAdd").onclick=()=>{const n=$("gName").value.trim(),q=Number($("gQty").value);if(!n||!Number.isInteger(q)||q<1){feedback("Item name aur positive whole quantity enter karo.");return;}const box=$("inventoryBox");if(box.textContent==="Inventory is empty")box.textContent="";const item=document.createElement("span");item.textContent=n+" × "+q;box.append(item);$("gName").value="";completedGame();feedback("Item inventory mein store hua. Name aur quantity alag values hain.");};
    if(g==="potion")$("gameCheck").onclick=()=>{const a=Number($("gA").value),b=Number($("gB").value),op=$("gOp").value,r=op==="+"?a+b:op==="-"?a-b:a*b;if(op==="+"&&r===7){completedGame();feedback("Potion complete! 3 + 4 = 7. Addition ne values combine ki.");}else feedback("Abhi result "+r+" hai. Target 7 hai—inputs aur operator check karo.");};
    if(g==="smart-gate")$("gameCheck").onclick=()=>{const ok=$("gKey").value==="yes"&&Number($("gLevel").value)>=3;$("gameResult").textContent=ok?"🔓 Gate open":"🔒 Gate locked";if(ok){completedGame();feedback("Dono conditions true hain. && dono requirements check karta hai.");}else feedback("Key bhi chahiye aur level 3 ya zyada bhi.");};
    if(g==="clockwork")$("gameCycle").onclick=async()=>{const lamps=[...$("lanterns").children];lamps.forEach(a=>a.classList.remove("lit"));$("gameCycle").disabled=true;for(let i=0;i<lamps.length;i++){await new Promise(r=>setTimeout(r,260));lamps[i].classList.add("lit");feedback("Loop round "+(i+1)+" / 5");}$("gameCycle").disabled=false;completedGame();feedback("Five lanterns lit. Same action five times repeat hui.");};
    if(g==="spell")$("gameCheck").onclick=()=>{const n=Number($("gPower").value);$("gameResult").textContent="Returned power: "+n*2;completedGame();feedback("Function ne input "+n+" liya aur "+n*2+" return kiya.");};
    if(g==="archive")$("gameCheck").onclick=()=>{const key=$("gSearch").value,values={moonKey:4,sunCoin:12,mapScroll:1};if(!key){feedback("Pehle key select karo.");return;}if(key==="moonKey"){completedGame();feedback("moonKey ki value 4 mili. Map key se matching value lookup hui.");}else feedback("Is key ki value "+values[key]+" hai. Moon key wali entry find karo.");};
    if(g==="character")$("gameCheck").onclick=()=>{const n=$("gName").value.trim(),q=Number($("gQty").value);if(!n||!Number.isInteger(q)||q<1){feedback("Valid name aur level enter karo.");return;}$("gameResult").textContent="🛡️ "+n+" · Level "+q;completedGame();feedback("Name aur level ek record mein group ho gaye—ye struct ka idea hai.");};
    if(g==="safety")$("gameCheck").onclick=()=>{const bad=$("gError").value==="error";$("gameResult").textContent=bad?"⚠️ Error handled · Stop safely":"✓ Success path · Use the result";completedGame();feedback(bad?"Error check karke safely stop kiya.":"Success path choose kiya, error check ke baad result use hota hai.");};
  }
  function renderQuiz(panel){
    const x=u(),passed=isDone(index),q=x.quiz[Math.min(quiz,x.quiz.length-1)];
    panel.innerHTML='<div class="academy-solve"><div class="academy-eyebrow">MASTERY CHECK · QUESTION '+Math.min(quiz+1,x.quiz.length)+' / '+x.quiz.length+'</div><h2>'+(passed?"Region mastered!":"Show what you understood")+'</h2><div class="academy-quiz-progress">'+x.quiz.map((_,i)=>'<i class="'+(i<quiz?"done":i===quiz?"active":"")+'"></i>').join("")+'</div>'+
      (passed?'<div class="academy-solve-success"><div>✦</div><h3>Lesson mastered</h3><p>100 XP earned. The next region is unlocked.</p><button id="solveMap" class="academy-primary">Back to curriculum</button></div>':'<div class="academy-question-card"><p>'+esc(q[0])+'</p><div class="academy-options">'+q[1].map((v,i)=>'<button data-answer="'+i+'"><b>'+String.fromCharCode(65+i)+'</b><span>'+esc(v)+'</span></button>').join("")+'</div><p id="quizFeedback" aria-live="polite"></p></div><p class="academy-solve-hint">Hint: lesson slides dobara dekh sakti ho. Guess karne se pehle reason socho.</p>');
    if(passed){$("solveMap").onclick=renderMap;return;}
    panel.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{const chosen=Number(b.dataset.answer);if(chosen===q[2]){b.classList.add("correct");panel.querySelectorAll("[data-answer]").forEach(z=>z.disabled=true);$("quizFeedback").textContent="Exactly! "+q[3];const next=document.createElement("button");next.className="academy-primary";next.textContent=quiz===x.quiz.length-1?"Complete lesson · 100 XP":"Next question →";$("quizFeedback").after(next);next.onclick=()=>{quiz++;if(quiz>=x.quiz.length&&!isDone(index)){state.done[lang].push(index);state.done[lang].sort((a,b)=>a-b);state.xp[lang]+=100;save();}renderTab();};}else{b.classList.add("wrong");b.disabled=true;$("quizFeedback").textContent="Not quite. "+q[3]+" Try another option.";}}); 
  }
  window.openOdysseyLearningAcademy = language => {
    if(language==="go"||language==="python") lang=language;
    const libraryButton=$("lsLibrary");if(libraryButton)libraryButton.dataset.openLibrary=lang;
    index=0;tab="learn";slide=0;quiz=0;
    renderMap();
  };
})();
