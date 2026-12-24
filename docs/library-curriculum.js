// Guided reading curriculum. Examples are read and explored locally.
export const libraryShelves = {
  "python": [
    {
      "title": "Your first Python program",
      "place": "Whispering Village",
      "skill": "Instructions and output",
      "story": "The village notice board is blank. Write the first message that welcomes every traveller.",
      "code": "print(\"Welcome to the Emerald Grove!\")",
      "real": "School announcement",
      "analogy": "School office har subah ek announcement bolta hai. Computer ko bhi ek instruction do to woh message display karta hai.",
      "bridge": "print() ko announcement speaker samjho. Quotes ke andar message hota hai.",
      "steps": [
        "Quotes text ko mark karte hain.",
        "print() text screen par bhejta hai."
      ],
      "slides": [
        {
          "title": "A program is a set of steps",
          "explain": "Program instructions ka set hai. Python unhein order mein follow karta hai.",
          "code": "print(\"Hello, world!\")",
          "takeaway": "Code ko top-to-bottom read kiya jata hai."
        },
        {
          "title": "print() shows output",
          "explain": "print() screen par information show karta hai. Text quotes mein likho.",
          "code": "print(\"Welcome, Mira!\")\nprint(2026)",
          "takeaway": "Text quotes mein hota hai; number quotes ke baghair likh sakte ho."
        },
        {
          "title": "Comments are notes",
          "explain": "# se start hone wali line comment hoti hai. Python usay execute nahi karta.",
          "code": "# Welcome the player\nprint(\"Welcome!\")",
          "takeaway": "Comments programmer ke liye notes hain."
        },
        {
          "title": "Read errors calmly",
          "explain": "Syntax error tab aata hai jab code ka grammar theek na ho—jaise missing quote ya bracket.",
          "code": "print(\"Hello\")",
          "takeaway": "Error ko clue samjho; line aur message check karo."
        }
      ]
    },
    {
      "title": "Variables and data types",
      "place": "Crystal River",
      "skill": "Store information",
      "story": "Remember traveller names, crystal counts and whether a lantern is lit.",
      "code": "name = \"Mira\"\ncrystals = 12\nactive = True",
      "real": "Library membership card",
      "analogy": "Har reader ka naam, borrowed books ki ginti aur active status card par alag fields mein hote hain.",
      "bridge": "name, crystals aur active ko card ke labels samjho. = label ko value deta hai.",
      "steps": [
        "name mein text store hota hai.",
        "Number aur True alag types hain. Nayi assignment purani value update kar sakti hai."
      ],
      "slides": [
        {
          "title": "Named storage",
          "explain": "Variable ek naam hai jiske through stored value access karte hain. Python mein assignment ke liye = use hota hai.",
          "code": "name = \"Mira\"\ncrystals = 12",
          "takeaway": "Python mein variable create karne se pehle type declare nahi karni hoti."
        },
        {
          "title": "Common data types",
          "explain": "int whole number, float decimal, str text aur bool True/False values ke liye hotay hain.",
          "code": "age = 21\nprice = 4.5\nname = \"Mira\"\nactive = True",
          "takeaway": "Python type automatically infer karta hai."
        },
        {
          "title": "Update a value",
          "explain": "Same variable ko new value assign karke update kar sakte ho. = assignment hai aur == comparison.",
          "code": "coins = 10\ncoins = 15\nprint(coins)",
          "takeaway": "Assignment value store karta hai."
        },
        {
          "title": "Convert when needed",
          "explain": "int(), float() aur str() values convert karte hain jab conversion valid ho.",
          "code": "age_text = \"21\"\nage = int(age_text)\nprint(age + 1)",
          "takeaway": "input() text deta hai; numbers ke liye conversion useful hai."
        }
      ]
    },
    {
      "title": "Input, output and operators",
      "place": "Market of Many Things",
      "skill": "Calculate values",
      "story": "The market merchant needs help calculating prices, change and potion quantities.",
      "code": "price = 7\nquantity = 3\ntotal = price * quantity\nprint(total)",
      "real": "Grocery receipt",
      "analogy": "Teen apples har ek 7 rupees ke hon to cashier 7 ko 3 se multiply karta hai aur total receipt par likhta hai.",
      "bridge": "price aur quantity input values hain. * total calculate karta hai aur print result dikhata hai.",
      "steps": [
        "price aur quantity alag values hain.",
        "total = price * quantity calculation store karta hai; print(total) receipt jaisa output deta hai."
      ],
      "slides": [
        {
          "title": "Ask for information",
          "explain": "input() user se text read karta hai. Number chahiye to int() ya float() se convert karo.",
          "code": "name = input(\"Your name: \")\nage = int(input(\"Your age: \"))",
          "takeaway": "input() ka result string hota hai."
        },
        {
          "title": "Display a result",
          "explain": "print() values show karta hai. f-string se text ke andar values add kar sakte ho.",
          "code": "coins = 12\nprint(f\"You have {coins} coins\")",
          "takeaway": "f-string ke braces mein variable likhte hain."
        },
        {
          "title": "Math operators",
          "explain": "+ add, - subtract, * multiply, / division, // floor division aur % remainder deta hai.",
          "code": "print(7 / 2)  # 3.5\nprint(7 // 2) # 3\nprint(17 % 5) # 2",
          "takeaway": "/ decimal division; // floor division."
        },
        {
          "title": "Compare and combine",
          "explain": "==, !=, >, <, >=, <= comparisons hain. and, or, not logical operators hain.",
          "code": "coins = 12\nprint(coins >= 10)\nprint(coins > 5 and coins < 20)",
          "takeaway": "Boolean values True aur False capital letters se likhte hain."
        }
      ]
    },
    {
      "title": "Conditions and decisions",
      "place": "Lantern Forest",
      "skill": "Choose a path",
      "story": "The forest path opens only for travellers who carry a map and enough energy.",
      "code": "has_map = True\nenergy = 8\nif has_map and energy >= 5:\n    print(\"Enter\")\nelse:\n    print(\"Prepare first\")",
      "real": "Library entry rule",
      "analogy": "Reading room mein jane ke liye membership active aur age requirement dono poori honi chahiye.",
      "bridge": "and dono rules ko jorta hai. if rule true ho to pehla block, warna else chalta hai.",
      "steps": [
        "has_map ek true/false value hai; energy ek number hai.",
        "Indentation batati hai kaunsi instructions if ya else ka hissa hain."
      ],
      "slides": [
        {
          "title": "A condition is True or False",
          "explain": "Comparison expression Boolean result deti hai. Program us result ke mutabiq decision le sakta hai.",
          "code": "energy = 8\nready = energy >= 5",
          "takeaway": "ready ki value True hogi."
        },
        {
          "title": "if and indentation",
          "explain": "if ke baad condition likhte hain. Colon block start karta hai aur indentation block define karti hai.",
          "code": "if energy >= 5:\n    print(\"Path open\")",
          "takeaway": "Python mein indentation syntax ka part hai."
        },
        {
          "title": "elif and else",
          "explain": "elif another condition test karta hai. else tab run hota hai jab pehle conditions true na hon.",
          "code": "if score >= 80:\n    print(\"Gold\")\nelif score >= 50:\n    print(\"Silver\")\nelse:\n    print(\"Retry\")",
          "takeaway": "Conditions top-to-bottom check hoti hain."
        },
        {
          "title": "and, or and not",
          "explain": "and ke liye dono true, or ke liye kam az kam ek true, not Boolean result reverse karta hai.",
          "code": "if has_map and energy >= 5:\n    print(\"Enter\")",
          "takeaway": "Real-life rules ko chhoti conditions mein divide karo."
        }
      ]
    },
    {
      "title": "Loops and repetition",
      "place": "Waterfall Steps",
      "skill": "Repeat actions",
      "story": "Light every waterfall lamp with one repeatable instruction instead of writing it many times.",
      "code": "for lamp in range(1, 4):\n    print(\"Light\", lamp)",
      "real": "Watering a row of plants",
      "analogy": "Gardener har plant ko ek baar pani deta hai. Har plant ke liye wohi action repeat hota hai.",
      "bridge": "for ek action ko har number ke liye repeat karta hai. range ka end include nahi hota.",
      "steps": [
        "range(1, 4) se 1, 2, 3 milte hain.",
        "Har round mein lamp ki value badalti hai aur body print karti hai."
      ],
      "slides": [
        {
          "title": "Why loops?",
          "explain": "Loop repeated task automatically karta hai. Code shorter aur easier to update hota hai.",
          "code": "for step in range(3):\n    print(step)",
          "takeaway": "Body har round mein repeat hoti hai."
        },
        {
          "title": "for and range()",
          "explain": "for sequence ke har item par chalta hai. range(3) values 0, 1, 2 deta hai; stop value include nahi hoti.",
          "code": "for step in range(3):\n    print(step)",
          "takeaway": "range(3) mein total three values hain."
        },
        {
          "title": "while loop",
          "explain": "while tab tak repeat hota hai jab tak condition True ho. Condition update karna zaroori hai.",
          "code": "energy = 3\nwhile energy > 0:\n    print(energy)\n    energy -= 1",
          "takeaway": "Energy zero par condition False ho jati hai."
        },
        {
          "title": "break and continue",
          "explain": "break current loop stop karta hai. continue current round skip karke next round par chala jata hai.",
          "code": "for n in range(5):\n    if n == 3:\n        break\n    print(n)",
          "takeaway": "break loop ko end karta hai."
        }
      ]
    },
    {
      "title": "Functions and returns",
      "place": "Inventor's Workshop",
      "skill": "Reusable actions",
      "story": "Turn the inventor's repeated recipe into one reusable function.",
      "code": "def double(number):\n    return number * 2\n\nprint(double(6))",
      "real": "A recipe card",
      "analogy": "Chai banane ki recipe ek baar likh kar har cup ke liye use karte hain. Quantity badalne par recipe dobara likhne ki zaroorat nahi.",
      "bridge": "def recipe define karta hai, parameter input hai aur return result wapas deta hai.",
      "steps": [
        "number ko call se value milti hai.",
        "return number * 2 result bhejta hai; double(6) mein number 6 hai."
      ],
      "slides": [
        {
          "title": "Define a function",
          "explain": "def keyword function define karta hai. Indented lines function body hoti hain.",
          "code": "def greet():\n    print(\"Welcome\")",
          "takeaway": "Definition function banati hai; call function run karta hai."
        },
        {
          "title": "Parameters and arguments",
          "explain": "Parameter definition mein input ka naam hai. Argument actual value hai jo call mein pass hoti hai.",
          "code": "def greet(name):\n    print(\"Hello\", name)\ngreet(\"Mira\")",
          "takeaway": "name parameter hai; Mira argument."
        },
        {
          "title": "Return a value",
          "explain": "return function se result wapas bhejta hai. Result variable mein store kar sakte ho.",
          "code": "def double(number):\n    return number * 2\nanswer = double(6)",
          "takeaway": "return value deta hai; print sirf output display karta hai."
        },
        {
          "title": "Organize with functions",
          "explain": "Bari problem ko small named functions mein divide karo. Har function ek clear responsibility rakhe.",
          "code": "def total(price, quantity):\n    return price * quantity",
          "takeaway": "Small functions ko understand aur test karna easy hota hai."
        }
      ]
    },
    {
      "title": "Lists and dictionaries",
      "place": "Ancient Library",
      "skill": "Organize many values",
      "story": "The library needs to store many books and quickly find each owner.",
      "code": "books = [\"Go Basics\", \"Python Stories\"]\nowners = {\"Go Basics\": \"Mira\"}\nprint(owners[\"Go Basics\"])",
      "real": "Bookshelves and catalogues",
      "analogy": "Shelf par books order mein rakhi hain. Catalogue mein title ke saamne borrower ka naam milta hai.",
      "bridge": "List order rakhti hai aur index se item milta hai. Dictionary key ke saamne value rakhti hai.",
      "steps": [
        "books[0] pehli book ko refer karta hai.",
        "owners mein title key hai. Square brackets se us key ka value milta hai."
      ],
      "slides": [
        {
          "title": "Lists keep ordered items",
          "explain": "List ordered aur changeable collection hai. Index zero se start hota hai.",
          "code": "items = [\"key\", \"map\", \"coin\"]\nprint(items[0])",
          "takeaway": "items[0] first element deta hai."
        },
        {
          "title": "Add and remove",
          "explain": "append() list ke end par item add karta hai; remove() matching value remove karta hai.",
          "code": "items.append(\"potion\")\nitems.remove(\"map\")",
          "takeaway": "List ki values update ho sakti hain."
        },
        {
          "title": "Tuples and sets",
          "explain": "Tuple ordered lekin immutable hota hai. Set unique values rakhta hai; duplicates collapse ho jate hain.",
          "code": "fixed = (4, 7)\nunique = {2, 2, 3}",
          "takeaway": "Empty set set() se banta hai."
        },
        {
          "title": "Dictionaries use keys",
          "explain": "Dictionary key-value pairs store karti hai. Key se matching value lookup hoti hai.",
          "code": "player = {\"name\": \"Mira\", \"level\": 3}\nprint(player[\"name\"])",
          "takeaway": "Dictionary key se value find karti hai."
        }
      ]
    },
    {
      "title": "Errors, files and next steps",
      "place": "Royal Observatory",
      "skill": "Write resilient programs",
      "story": "The observatory notebook sometimes contains missing or invalid information. Handle it safely.",
      "code": "try:\n    age = int(\"21\")\nexcept ValueError:\n    print(\"Enter a whole number\")",
      "real": "A form with a missing field",
      "analogy": "Admission form mein age ki jagah word likha ho to form clear message deta hai. Office file ko kaam ke baad band karta hai.",
      "bridge": "try mein conversion ho sakti hai; ValueError par except message deta hai. with file ko safely close karta hai.",
      "steps": [
        "int() text ko whole number mein convert karta hai jab text valid ho.",
        "Invalid text par ValueError aata hai. except us case ko handle karta hai."
      ],
      "slides": [
        {
          "title": "Errors are clues",
          "explain": "Syntax errors grammar se related hote hain; runtime errors program ke chalne ke waqt aa sakte hain.",
          "code": "age = int(\"twenty\")\n# ValueError",
          "takeaway": "Error message mein issue ki type dekho."
        },
        {
          "title": "Handle exceptions",
          "explain": "try mein risky code aur except mein matching error ka response likhte hain.",
          "code": "try:\n    age = int(\"twenty\")\nexcept ValueError:\n    print(\"Enter a number\")",
          "takeaway": "Exception ko safely handle karo; silently ignore mat karo."
        },
        {
          "title": "Read a file",
          "explain": "with open file open karta hai. r read aur w write mode hota hai.",
          "code": "with open(\"notes.txt\", \"r\") as file:\n    text = file.read()",
          "takeaway": "with block complete hone par file safely close hoti hai."
        },
        {
          "title": "Keep building",
          "explain": "Ab variables, conditions, loops, functions aur collections ko small projects mein combine karo.",
          "code": "Plan → Write → Review → Improve",
          "takeaway": "Practice aur projects se understanding strong hoti hai."
        }
      ]
    }
  ],
  "go": [
    {
      "title": "Your first Go program",
      "place": "Founder's Courtyard",
      "skill": "Program structure",
      "story": "The courtyard lantern has gone dark. Help the royal scribe write the first program.",
      "code": "package main\n\nimport \"fmt\"\n\nfunc main() {\n    fmt.Println(\"Welcome, adventurer!\")\n}",
      "real": "A public notice board",
      "analogy": "School notice board par ek message lagana ho to board ki jagah, tools aur message ki instruction tay karte hain.",
      "bridge": "package main program ka entry package hai, fmt printing tool hai aur main() instructions shuru karta hai.",
      "steps": [
        "import \"fmt\" printing package available karta hai.",
        "func main() ke andar fmt.Println message print karta hai."
      ],
      "slides": [
        {
          "title": "What is a program?",
          "explain": "Program instructions ka set hota hai. Computer un instructions ko order mein follow karta hai. Programming mein hum problem ko chhote steps mein todte hain.",
          "code": "1. Start\n2. Show a welcome message\n3. Finish",
          "takeaway": "Program instructions hota hai; code un instructions ko language mein likhta hai."
        },
        {
          "title": "Package main",
          "explain": "Go file ke top par package declaration hoti hai. Executable program ke liye aam tor par package main use karte hain.",
          "code": "package main",
          "takeaway": "Ye Go ko batata hai ke file kis package ka hissa hai."
        },
        {
          "title": "Import fmt",
          "explain": "Go standard library ke packages ready-made tools dete hain. fmt text print karne aur input/output ke liye common package hai.",
          "code": "import \"fmt\"",
          "takeaway": "fmt package hai; Println uska function hai."
        },
        {
          "title": "The main function",
          "explain": "Executable program package main ke andar func main() se start hota hai. Curly braces function ka body show karti hain.",
          "code": "func main() {\n    // instructions go here\n}",
          "takeaway": "func ka matlab function. main program ka entry point hai."
        },
        {
          "title": "Print your first message",
          "explain": "fmt.Println screen par text show karta hai aur new line add karta hai. Text double quotes mein likhte hain.",
          "code": "fmt.Println(\"Welcome, adventurer!\")",
          "takeaway": "Output hoga: Welcome, adventurer!"
        }
      ]
    },
    {
      "title": "Variables and data types",
      "place": "Marble Exchange",
      "skill": "Store information",
      "story": "The traders have lost track of every gem. Give each piece of information a named place.",
      "code": "score := 10\nplayerName := \"Mira\"\nactive := true\nscore = 15",
      "real": "A shop inventory card",
      "analogy": "Shopkeeper item ka naam, quantity aur available status likhta hai. Har field ki apni type hoti hai.",
      "bridge": "Go mein := local variable banata hai aur value se type infer hoti hai. = existing value update karta hai.",
      "steps": [
        "score := 10 mein score int infer hota hai.",
        "playerName text aur active bool hai. score = 15 value badalta hai."
      ],
      "slides": [
        {
          "title": "A named box",
          "explain": "Variable memory mein value store karne ka named place hai. Naam ke through baad mein value read ya update kar sakte hain.",
          "code": "score := 10\nplayerName := \"Mira\"",
          "takeaway": "score naam hai; 10 uski value hai."
        },
        {
          "title": "Declare with var",
          "explain": "var se variable declare karte hain. Type explicitly likh sakte hain.",
          "code": "var coins int = 25\nvar player string = \"Mira\"",
          "takeaway": "int whole numbers aur string text ke liye hota hai."
        },
        {
          "title": "Short declaration :=",
          "explain": "Function ke andar := variable banata hai aur value se type infer karta hai.",
          "code": "coins := 25\nplayer := \"Mira\"\nactive := true",
          "takeaway": ":= new local variable declare karta hai."
        },
        {
          "title": "Common data types",
          "explain": "int whole number, float64 decimal, string text aur bool true/false store karta hai.",
          "code": "age := 21\nprice := 4.5\nname := \"Mira\"\nactive := true",
          "takeaway": "Go statically typed language hai; har variable ki type hoti hai."
        },
        {
          "title": "Update and constants",
          "explain": "Existing variable ko update karne ke liye = use karo. const fixed value ke liye hota hai.",
          "code": "coins := 10\ncoins = 15\nconst maxEnergy = 100",
          "takeaway": ":= declare karta hai, = existing value update karta hai."
        }
      ]
    },
    {
      "title": "Input, output and operators",
      "place": "Royal Treasury",
      "skill": "Work with values",
      "story": "The potion merchant needs a calculator. Combine ingredients and show the result.",
      "code": "sun := 17\nmoon := 5\nfmt.Println(sun + moon)\nfmt.Println(sun % moon)",
      "real": "A market bill",
      "analogy": "Fruit ka rate aur quantity se total banta hai. Agar cheezen barabar groups mein baantni hon to remainder bhi kaam aata hai.",
      "bridge": "+ values jorta hai aur % division ka remainder deta hai. fmt.Println result dikhata hai.",
      "steps": [
        "sun + moon dono values ka sum hai.",
        "sun % moon mein division ke baad bachi value milti hai."
      ],
      "slides": [
        {
          "title": "Show information",
          "explain": "fmt.Print output deta hai; fmt.Println output ke baad newline lagata hai; fmt.Printf formatted output ke liye hota hai.",
          "code": "fmt.Print(\"Coins: \")\nfmt.Println(25)",
          "takeaway": "%d formatted integer placeholder hai."
        },
        {
          "title": "Arithmetic operators",
          "explain": "+ add, - subtract, * multiply, / divide aur % remainder deta hai.",
          "code": "fmt.Println(7 + 2) // 9\nfmt.Println(17 % 5) // 2",
          "takeaway": "17 % 5 mein 2 remainder bachta hai."
        },
        {
          "title": "Integer division",
          "explain": "Dono operands int hon to division integer result deta hai; decimal part drop hota hai.",
          "code": "fmt.Println(7 / 2) // 3\nfmt.Println(7.0 / 2.0) // 3.5",
          "takeaway": "Data type calculation ka result affect karti hai."
        },
        {
          "title": "Compare and combine",
          "explain": "==, !=, >, <, >=, <= comparisons hain. &&, || aur ! logical operators hain.",
          "code": "coins := 12\nfmt.Println(coins >= 10) // true\nfmt.Println(coins == 5) // false",
          "takeaway": "Comparison ka result bool hota hai."
        },
        {
          "title": "Input ka idea",
          "explain": "fmt.Scan input read kar sakta hai. Variable ka address & ke saath dete hain taa ke input us variable mein store ho.",
          "code": "var age int\nfmt.Scan(&age)\nfmt.Println(age)",
          "takeaway": "&age address deta hai; pointers mein is concept ko detail se dekhenge."
        }
      ]
    },
    {
      "title": "Conditions and decisions",
      "place": "Council Chamber",
      "skill": "Choose a path",
      "story": "The castle gate has one rule: only a prepared adventurer can enter.",
      "code": "hasKey := true\nlevel := 3\nif hasKey && level >= 3 {\n    fmt.Println(\"Gate open\")\n} else {\n    fmt.Println(\"Not yet\")\n}",
      "real": "A reading-room entrance",
      "analogy": "Librarian sirf us reader ko andar bhejta hai jiske paas card bhi ho aur required level bhi ho.",
      "bridge": "&& dono conditions ko jorta hai. if true ho to uska block chalta hai; warna else.",
      "steps": [
        "hasKey true hona chahiye aur level kam az kam 3.",
        "Braces har branch ki instructions ko group karti hain."
      ],
      "slides": [
        {
          "title": "A condition is true or false",
          "explain": "Condition ek expression hoti hai jo true ya false deti hai. Program result ke mutabiq path choose karta hai.",
          "code": "coins := 12\nready := coins >= 10",
          "takeaway": "12 >= 10 true hai."
        },
        {
          "title": "The if statement",
          "explain": "if block tab run hota hai jab condition true ho. Go mein condition ke around parentheses nahi lagate; braces required hain.",
          "code": "if coins >= 10 {\n    fmt.Println(\"Gate open\")\n}",
          "takeaway": "Curly braces if block ko define karti hain."
        },
        {
          "title": "else and else if",
          "explain": "else alternate path deta hai. else if multiple conditions ko order mein check karta hai.",
          "code": "if score >= 80 {\n    fmt.Println(\"Gold\")\n} else if score >= 50 {\n    fmt.Println(\"Silver\")\n} else {\n    fmt.Println(\"Retry\")\n}",
          "takeaway": "Pehli true condition ka block run hota hai."
        },
        {
          "title": "Combine conditions",
          "explain": "&& ka matlab dono conditions true hon. || ka matlab kam az kam ek true ho. ! result ko reverse karta hai.",
          "code": "if hasKey && level >= 3 {\n    fmt.Println(\"Enter\")\n}",
          "takeaway": "Gate ke liye key bhi aur level bhi required hain."
        },
        {
          "title": "Dry-run the decision",
          "explain": "Pehle variables ki values dekho, phir condition evaluate karo, phir decide karo kaunsa block chalega.",
          "code": "score := 78\nscore >= 80 // false\nscore >= 50 // true",
          "takeaway": "78 par Gold nahi, Silver print hoga."
        }
      ]
    },
    {
      "title": "Loops and repetition",
      "place": "Mountain Pass",
      "skill": "Repeat instructions",
      "story": "Five lanterns need lighting. Teach the clockwork machine to repeat one action.",
      "code": "for i := 1; i <= 3; i++ {\n    fmt.Println(\"Lantern\", i)\n}",
      "real": "Checking a row of lamps",
      "analogy": "Caretaker teen lamps ko ek ek karke check karta hai. Har lamp par same step repeat hota hai.",
      "bridge": "Go ka for start, condition aur update se repetition control karta hai.",
      "steps": [
        "i := 1 se pehla round shuru hota hai.",
        "i <= 3 tak body chalti hai aur i++ har round ke baad 1 barhata hai."
      ],
      "slides": [
        {
          "title": "Why loops?",
          "explain": "Loop instructions ko repeat karta hai. Jab task multiple times karna ho to copy-paste ke bajaye loop use karo.",
          "code": "Print 1\nPrint 2\nPrint 3",
          "takeaway": "Loop repeated action ko ek pattern bana deta hai."
        },
        {
          "title": "Go uses for",
          "explain": "Counted loop mein initialization, condition aur update teen parts hote hain.",
          "code": "for i := 1; i <= 3; i++ {\n    fmt.Println(i)\n}",
          "takeaway": "i := 1 start; i <= 3 condition; i++ har round ke baad 1 add karta hai."
        },
        {
          "title": "Dry-run each round",
          "explain": "Pehle condition check hoti hai, phir body run hoti hai, phir update. Condition false ho to loop stop.",
          "code": "i=1 → print 1 → i=2\ni=2 → print 2 → i=3\ni=3 → print 3 → i=4\ni=4 → stop",
          "takeaway": "Output 1, 2, 3 hai. 4 print nahi hota."
        },
        {
          "title": "Condition-only loop",
          "explain": "for ko sirf condition ke saath bhi use kar sakte hain. Ye while-style loop jaisa hota hai.",
          "code": "energy := 3\nfor energy > 0 {\n    fmt.Println(energy)\n    energy--\n}",
          "takeaway": "energy-- har round mein 1 subtract karta hai."
        },
        {
          "title": "Repeat over a collection",
          "explain": "range collection ke elements par loop chalata hai aur index/value deta hai.",
          "code": "items := []string{\"key\", \"map\"}\nfor index, item := range items {\n    fmt.Println(index, item)\n}",
          "takeaway": "range ko slices ke lesson mein aur practice karenge."
        }
      ]
    },
    {
      "title": "Functions and returns",
      "place": "Scribe's Hall",
      "skill": "Reusable actions",
      "story": "The royal scribe repeats the same spell. Turn it into one reusable function.",
      "code": "func double(n int) int {\n    return n * 2\n}\n\nanswer := double(6)",
      "real": "A reusable calculator",
      "analogy": "Calculator ka double button har input ko do guna karta hai. Button ka rule ek hi hai, input badal sakta hai.",
      "bridge": "func reusable action define karta hai. Parameter ka type aur return type Go ko batate hain ke kya aayega aur jayega.",
      "steps": [
        "n int ka matlab input whole number hai.",
        "return n * 2 result deta hai. double(6) se 12 milta hai."
      ],
      "slides": [
        {
          "title": "A function is reusable",
          "explain": "Function code ka named block hai. Ek dafa define karo aur zaroorat par call karo.",
          "code": "func greet() {\n    fmt.Println(\"Welcome\")\n}",
          "takeaway": "Definition function banati hai; call usay run karta hai."
        },
        {
          "title": "Parameters carry input",
          "explain": "Parameter function ko input deta hai. Same function different values ke saath kaam kar sakta hai.",
          "code": "func greet(name string) {\n    fmt.Println(\"Hello\", name)\n}\ngreet(\"Mira\")",
          "takeaway": "name parameter hai; Mira argument."
        },
        {
          "title": "Return a result",
          "explain": "Return type parameters ke baad aati hai. return result caller ko wapas bhejta hai.",
          "code": "func double(n int) int {\n    return n * 2\n}",
          "takeaway": "double(6) ka result 12 hai."
        },
        {
          "title": "Use the returned value",
          "explain": "Returned result variable mein store ya further calculation mein use ho sakta hai.",
          "code": "total := double(6)\nfmt.Println(total)",
          "takeaway": "Function result ko program ke next steps mein use kar sakte ho."
        }
      ]
    },
    {
      "title": "Slices and maps",
      "place": "Archive of Maps",
      "skill": "Organize collections",
      "story": "The archive has hundreds of artifacts. Store and find items without losing track.",
      "code": "items := []string{\"key\", \"map\"}\nitems = append(items, \"coin\")\nstock := map[string]int{\"coin\": 15}",
      "real": "An archive catalogue",
      "analogy": "Archive mein documents ki ordered list aur har document ki copies ka record hota hai.",
      "bridge": "Slice ordered items rakhti hai. append updated slice deta hai. Map key se quantity dhoondta hai.",
      "steps": [
        "[]string ek string slice hai; append naya item jorta hai.",
        "map[string]int mein key text aur value integer hoti hai."
      ],
      "slides": [
        {
          "title": "Arrays have fixed length",
          "explain": "Array same type ke multiple values store karta hai. Uski length fixed hoti hai.",
          "code": "var scores [3]int\nscores[0] = 8",
          "takeaway": "Index 0 se start hota hai."
        },
        {
          "title": "Slices can grow",
          "explain": "Slice flexible sequence hai. append se elements add kar sakte hain.",
          "code": "items := []string{\"key\", \"map\"}\nitems = append(items, \"coin\")",
          "takeaway": "append updated slice return karta hai."
        },
        {
          "title": "Read with range",
          "explain": "range slice ke har element ka index aur value deta hai.",
          "code": "for i, item := range items {\n    fmt.Println(i, item)\n}",
          "takeaway": "i index hai aur item current value."
        },
        {
          "title": "Maps use keys",
          "explain": "Map key ke through value find karta hai. Example item name ke against quantity.",
          "code": "stock := map[string]int{\"coin\": 15}\nfmt.Println(stock[\"coin\"])",
          "takeaway": "map[string]int ka matlab string keys aur int values."
        }
      ]
    },
    {
      "title": "Structs and methods",
      "place": "Inventor's Atelier",
      "skill": "Model real things",
      "story": "The inventor wants each artifact to carry its own name and power.",
      "code": "type Artifact struct {\n    Name string\n    Power int\n}\nitem := Artifact{Name: \"Moon Key\", Power: 7}",
      "real": "A library book record",
      "analogy": "Ek book ka title aur page count ek card par rakhna asaan hai. Card se related details ek saath milti hain.",
      "bridge": "struct related fields ko ek type mein group karta hai. Methods us type ke saath actions jorte hain.",
      "steps": [
        "Artifact mein Name aur Power fields hain.",
        "Artifact{...} se instance banta hai aur item.Name se field read hoti hai."
      ],
      "slides": [
        {
          "title": "Why a struct?",
          "explain": "Struct related fields ko ek custom data type mein group karta hai.",
          "code": "type Artifact struct {\n    Name string\n    Power int\n}",
          "takeaway": "Struct blueprint hai jo fields define karta hai."
        },
        {
          "title": "Create a value",
          "explain": "Struct define hone ke baad uska value create karke fields set kar sakte ho.",
          "code": "item := Artifact{Name: \"Moon Key\", Power: 7}",
          "takeaway": "item ek Artifact value hai."
        },
        {
          "title": "Read fields",
          "explain": "Dot notation se field access karte hain.",
          "code": "fmt.Println(item.Name)\nfmt.Println(item.Power)",
          "takeaway": "Name aur Power struct ke fields hain."
        },
        {
          "title": "Methods add behavior",
          "explain": "Method function jaisa hota hai lekin receiver ke saath type se attach hota hai.",
          "code": "func (a Artifact) Describe() {\n    fmt.Println(a.Name, a.Power)\n}",
          "takeaway": "Fields data hain; methods behavior."
        }
      ]
    },
    {
      "title": "Pointers, interfaces and errors",
      "place": "Grand Citadel",
      "skill": "Next-level Go",
      "story": "The citadel's systems are connected. Learn how Go describes behavior and reports problems.",
      "code": "value, err := doWork()\nif err != nil {\n    fmt.Println(err)\n    return\n}\nfmt.Println(value)",
      "real": "A shared catalogue reference",
      "analogy": "Do librarians ek hi catalogue record ko refer karte hain. Agar original record update ho to reference se nayi value milti hai. Kabhi record milta hi nahi, is liye error report hota hai.",
      "bridge": "& address leta hai aur * pointer se value read karta hai. Interface required methods batata hai. error operation ki failure report kar sakta hai.",
      "steps": [
        "p := &score mein p score ka address rakhta hai; *p value read karta hai.",
        "err != nil failure check hai. Error hone par return se aage ka result use nahi hota."
      ],
      "slides": [
        {
          "title": "Pointers show an address",
          "explain": "Pointer memory address store karta hai. & variable ka address deta hai aur * pointer ke through value access karta hai.",
          "code": "score := 10\np := &score\nfmt.Println(*p)",
          "takeaway": "Pointers ko values aur variables clear hone ke baad seekhna easier hai."
        },
        {
          "title": "Interfaces describe behavior",
          "explain": "Interface methods ka set define karta hai. Required methods implement karne wali type interface satisfy karti hai.",
          "code": "type Speaker interface {\n    Speak() string\n}",
          "takeaway": "Interface batata hai object kya kar sakta hai."
        },
        {
          "title": "Errors are values",
          "explain": "Go functions aksar result ke saath error return karte hain. err != nil ka matlab error value present hai.",
          "code": "value, err := doWork()\nif err != nil {\n    fmt.Println(err)\n    return\n}",
          "takeaway": "nil ka matlab yahan error nahi mila."
        },
        {
          "title": "Build in layers",
          "explain": "Pehle variables, decisions, loops aur functions practice mein strong karo; phir advanced topics easy honge.",
          "code": "Learn → Experiment → Practice\n→ Build → Review",
          "takeaway": "Ratta nahi; examples aur projects se understanding banao."
        }
      ]
    }
  ]
};
