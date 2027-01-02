/* ============================================================
   SUBJECT — Mobile Application Development (Dart / Flutter)
   Prelim populated from source material; other terms are null (blank).
   Includes labLessons (installation + laboratory) and code templates.
   ============================================================ */

export const mobile = {
  "id": "mobile",
  "name": "Mobile Application Development",
  "track": "Dart / Flutter",
  "code": "IT 309",
  "desc": "Build cross-platform mobile apps with Dart and Flutter — from mobile fundamentals to the Dart language.",
  "format": "LEC + LAB",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Introduction to Mobile Applications",
          "mins": 12,
          "objectives": [
            "Explain what a mobile application is and how it differs from desktop software.",
            "Compare Android and iOS in terms of developer ecosystem, app stores, and security.",
            "Classify common mobile app types and name languages and tools used to build them."
          ],
          "topics": [
            {
              "title": "What Is a Mobile Application?",
              "body": [
                "A mobile application is software designed for smartphones and tablets, offering specific, focused functionality such as a game, a calculator, or a web browser.",
                "Unlike desktop software, mobile apps focus on single-purpose tasks and are built around touch, sensors, and connectivity. Instead of mouse-and-keyboard workflows, they respond to taps, gestures, location, and network access."
              ],
              "visual": {
                "type": "cards",
                "title": "Mobile app basics",
                "hint": "Click a card to flip it and reveal the definition.",
                "cards": [
                  {
                    "front": "Mobile application",
                    "back": "Software designed for smartphones and tablets with focused functionality."
                  },
                  {
                    "front": "Single-purpose focus",
                    "back": "Apps usually do one task well — a game, calculator, or browser."
                  },
                  {
                    "front": "Input & context",
                    "back": "Built around touch, sensors, and connectivity instead of a mouse and keyboard."
                  },
                  {
                    "front": "Desktop software",
                    "back": "Runs on PCs with richer multitasking; mobile apps are narrower and context-aware."
                  },
                  {
                    "front": "Common examples",
                    "back": "Games, calculators, web browsers, and messaging apps."
                  }
                ]
              }
            },
            {
              "title": "Android vs iOS",
              "body": [
                "Android (Google, open-source, Linux-based) and iOS (Apple, proprietary, Unix-based) dominate the mobile market.",
                "They differ in developer ecosystem, customization, app stores, hardware variety, update timelines, interface, security, and ecosystem integration — and together they account for almost all smartphones in use today."
              ],
              "visual": {
                "type": "compare",
                "title": "Android vs iOS",
                "hint": "Click a side to focus it and compare the points.",
                "left": {
                  "title": "Android",
                  "tagline": "Google · open-source · Linux-based",
                  "points": [
                    "Open-source platform used by many device makers",
                    "Wide hardware variety and deep customization",
                    "Built with Android Studio using Java or Kotlin",
                    "Update timelines vary by manufacturer"
                  ]
                },
                "right": {
                  "title": "iOS",
                  "tagline": "Apple · proprietary · Unix-based",
                  "points": [
                    "Closed ecosystem with tightly integrated hardware",
                    "Apps distributed through Apple's App Store",
                    "Built with Swift and Xcode",
                    "Consistent updates across supported devices"
                  ]
                },
                "note": "Both dominate the market and differ in security, interface, and ecosystem integration."
              }
            },
            {
              "title": "App Types & Categories",
              "body": [
                "Mobile apps come in many forms: native apps written for one platform, web apps that run in the browser, hybrid apps that combine web technology with a native shell, and progressive web apps (PWAs).",
                "There are also many app categories, including games, business, social media, e-commerce, education, health and fitness, lifestyle, entertainment, and utilities."
              ],
              "visual": {
                "type": "sort",
                "title": "Classify the app format",
                "hint": "Pick the bucket that matches the description.",
                "prompt": "Sort each item into the right bucket.",
                "categories": [
                  "Native",
                  "Web",
                  "Hybrid",
                  "PWA"
                ],
                "items": [
                  {
                    "text": "Written separately for Android and iOS in each platform's language",
                    "category": 0,
                    "explain": "Native apps are built for one platform at a time."
                  },
                  {
                    "text": "Runs in the browser and needs no app-store install",
                    "category": 1,
                    "explain": "Web apps run on web technology inside the browser."
                  },
                  {
                    "text": "Combines web code with a native shell wrapper",
                    "category": 2,
                    "explain": "Hybrid apps wrap web technology in a native shell."
                  },
                  {
                    "text": "Installable from the web and works offline like an app",
                    "category": 3,
                    "explain": "PWAs use modern web capabilities to behave like installed apps."
                  },
                  {
                    "text": "Uses device hardware directly and comes from an app store",
                    "category": 0,
                    "explain": "Store-installed apps using native APIs are native apps."
                  }
                ]
              }
            },
            {
              "title": "Languages, Frameworks & Tools",
              "body": [
                "Native apps are built separately for each platform, while cross-platform frameworks let one codebase target multiple platforms. Flutter uses Dart; other popular mobile languages include Java and Kotlin (Android), Swift (iOS), and C# or C++ for games and cross-platform tools.",
                "Common IDEs and tools include Android Studio, Visual Studio Code, Unity3D, Solar2D, and GameMaker Studio. Choosing a platform and toolchain depends on the app's audience, budget, and performance needs."
              ],
              "visual": {
                "type": "layers",
                "title": "The mobile development stack",
                "hint": "Click a layer to see what belongs there.",
                "layers": [
                  {
                    "label": "Your app",
                    "meta": "what users see",
                    "detail": "Screens, features, and content people interact with."
                  },
                  {
                    "label": "Framework",
                    "meta": "Flutter",
                    "detail": "Cross-platform frameworks such as Flutter use one codebase to target multiple platforms."
                  },
                  {
                    "label": "Language",
                    "meta": "Dart · Java · Kotlin · Swift",
                    "detail": "Flutter uses Dart; native Android uses Java or Kotlin; native iOS uses Swift; C# and C++ appear in game and cross-platform tools."
                  },
                  {
                    "label": "IDE & tools",
                    "meta": "Android Studio · VS Code",
                    "detail": "Also game-focused tools: Unity3D, Solar2D, and GameMaker Studio. The choice depends on audience, budget, and performance."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Mobile apps target smartphones and tablets and are built around touch, sensors, and connectivity.",
            "Android is Google's open-source, Linux-based platform; iOS is Apple's proprietary, Unix-based platform.",
            "Apps span native, web, hybrid, and progressive web apps across many categories.",
            "Popular mobile languages include Java, Kotlin, Swift, Dart (with Flutter), C#, and C++.",
            "Common tools include Android Studio, VS Code, Unity3D, Solar2D, and GameMaker Studio."
          ],
          "check": {
            "question": "Which statement correctly describes Android?",
            "options": [
              "Apple's proprietary, Unix-based mobile operating system",
              "Google's open-source, Linux-based mobile operating system",
              "A cross-platform UI toolkit written in Swift",
              "A browser-only app format based on HTML and JavaScript"
            ],
            "answer": 1,
            "explain": "Android is developed by Google, is open-source, and is based on the Linux kernel. iOS is the proprietary, Unix-based platform from Apple."
          }
        },
        {
          "title": "Dart Programming Fundamentals",
          "mins": 12,
          "objectives": [
            "Explain how a Dart program starts and how print() differs from stdout.write().",
            "Declare variables using var, explicit types, final, and const.",
            "Read and parse user input safely with stdin.readLineSync() and tryParse()."
          ],
          "topics": [
            {
              "title": "Your First Dart Program",
              "body": [
                "Dart is an open-source, general-purpose language from Google, later standardized by ECMA. It powers Flutter apps and can also target the web (compiling to JavaScript via dart compile js / dart2js) and servers.",
                "A Dart program needs a main() entry point, each statement ends with a semicolon, and print() writes values to the terminal followed by a newline."
              ],
              "visual": {
                "type": "flow",
                "title": "How a Dart program runs",
                "hint": "Click a step to inspect it.",
                "steps": [
                  {
                    "label": "Write code",
                    "meta": "main.dart",
                    "detail": "Save your statements in a .dart file, such as main.dart."
                  },
                  {
                    "label": "Start at main()",
                    "meta": "entry point",
                    "detail": "Execution begins inside the main() function."
                  },
                  {
                    "label": "Run statements",
                    "meta": "top to bottom",
                    "detail": "Each statement ends with a semicolon and runs in order."
                  },
                  {
                    "label": "Show output",
                    "meta": "terminal",
                    "detail": "print() adds a newline; stdout.write() does not."
                  },
                  {
                    "label": "Target platforms",
                    "meta": "mobile · web · server",
                    "detail": "Flutter uses Dart for apps; dart2js compiles Dart for the web."
                  }
                ]
              }
            },
            {
              "title": "Variables, Types & Null Safety",
              "body": [
                "Dart is statically typed with type inference and sound null safety. Core types are int, double, String, bool, List, Map, and dynamic. Variables can be declared with var (type inferred) or an explicit type.",
                "final can be assigned once at runtime and const is fixed at compile time. Variables that may hold no value are nullable (for example String?) and default to null, while non-nullable variables must be initialized before use."
              ],
              "visual": {
                "type": "cards",
                "title": "Variable keywords",
                "hint": "Click a card to flip it.",
                "cards": [
                  {
                    "front": "var name = 'Ada';",
                    "back": "Type inferred from the value; it can be reassigned."
                  },
                  {
                    "front": "final int score = 90;",
                    "back": "Assigned once at runtime; it cannot be reassigned."
                  },
                  {
                    "front": "const double pi = 3.14;",
                    "back": "Compile-time constant; fixed before the program runs."
                  },
                  {
                    "front": "String? nickname;",
                    "back": "Nullable type — it may hold null, and it defaults to null."
                  },
                  {
                    "front": "String title;",
                    "back": "Non-nullable — it must be initialized before use."
                  }
                ]
              }
            },
            {
              "title": "Operators & String Interpolation",
              "body": [
                "Operators include arithmetic (+ - * / ~/ %), relational (== != > < >= <=), logical (&& || !), assignment (??= += -= *= /=), and type tests (is, is!).",
                "Note that / produces a double, while ~/ gives the integer quotient and % gives the remainder. String interpolation with ${...} inserts values into strings, for example 'Sum: ${a + b}'."
              ],
              "visual": {
                "type": "sort",
                "title": "Sort the Dart operators",
                "hint": "Choose the right operator group for each one.",
                "prompt": "Sort each operator into its group.",
                "categories": [
                  "Arithmetic",
                  "Relational & logical",
                  "Assignment & type tests"
                ],
                "items": [
                  {
                    "text": "~/ (integer quotient)",
                    "category": 0,
                    "explain": "Divides and returns a whole-number quotient."
                  },
                  {
                    "text": "% (remainder)",
                    "category": 0,
                    "explain": "Returns what is left over after division."
                  },
                  {
                    "text": "&& (logical AND)",
                    "category": 1,
                    "explain": "Combines two boolean conditions."
                  },
                  {
                    "text": "== (equality)",
                    "category": 1,
                    "explain": "Compares two values for equality."
                  },
                  {
                    "text": "??= (null-aware assignment)",
                    "category": 2,
                    "explain": "Assigns a value only when the variable is currently null."
                  },
                  {
                    "text": "is! (type test)",
                    "category": 2,
                    "explain": "Checks that a value is not of a given type."
                  }
                ]
              }
            },
            {
              "title": "Reading Input & Printing Output",
              "body": [
                "Use stdin.readLineSync() from dart:io to read input, and stdout.write() to print without a newline. readLineSync() returns String?, so use ! only when you know a line was entered.",
                "Parse text with int.parse or double.parse — prefer tryParse when input is unpredictable, because parse throws a FormatException on invalid text while tryParse returns null."
              ],
              "code": {
                "caption": "Try it — a first Dart program",
                "code": "import 'dart:io';\n\nvoid main() {\n  stdout.write('Enter a number: ');\n  int a = int.parse(stdin.readLineSync()!);\n  stdout.write('Enter another: ');\n  int b = int.parse(stdin.readLineSync()!);\n  print('The sum is: ${a + b}');\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Trace the sum program",
                "hint": "Step through the program with inputs 4 and 6.",
                "caption": "Trace the program with inputs 4 and 6",
                "columns": [
                  "a",
                  "b",
                  "output"
                ],
                "rows": [
                  {
                    "line": "stdout.write('Enter a number: ');",
                    "values": {
                      "a": "—",
                      "b": "—",
                      "output": "Enter a number: "
                    },
                    "note": "The prompt appears without a newline."
                  },
                  {
                    "line": "int a = int.parse(stdin.readLineSync()!);",
                    "values": {
                      "a": "4",
                      "b": "—",
                      "output": "Enter a number: "
                    },
                    "note": "User enters 4; parse returns int 4."
                  },
                  {
                    "line": "stdout.write('Enter another: ');",
                    "values": {
                      "a": "4",
                      "b": "—",
                      "output": "Enter another: "
                    },
                    "note": "After you press Enter, the second prompt prints without a trailing newline."
                  },
                  {
                    "line": "int b = int.parse(stdin.readLineSync()!);",
                    "values": {
                      "a": "4",
                      "b": "6",
                      "output": "Enter another: "
                    },
                    "note": "User enters 6; parse returns int 6."
                  },
                  {
                    "line": "print('The sum is: ${a + b}');",
                    "values": {
                      "a": "4",
                      "b": "6",
                      "output": "The sum is: 10"
                    },
                    "note": "Interpolation adds 4 + 6; print adds a newline."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Dart is open-source and statically typed with type inference; every program begins at main().",
            "var infers a type; final is set once at runtime; const is a compile-time constant.",
            "print() adds a newline, while stdout.write() does not.",
            "tryParse returns null on invalid text; parse throws a FormatException.",
            "/ gives a double, ~/ gives the integer quotient, and % gives the remainder."
          ],
          "check": {
            "question": "A program reads a number with int.parse(stdin.readLineSync()!) and the user types 'abc'. What happens?",
            "options": [
              "The program prints null and keeps running",
              "int.parse throws a FormatException at runtime",
              "Dart silently converts 'abc' to 0",
              "The compiler rejects the program before it runs"
            ],
            "answer": 1,
            "explain": "int.parse throws a FormatException when the text is not a valid integer. That is why int.tryParse() is preferred for unpredictable user input: it returns null instead."
          }
        },
        {
          "title": "Decision Control & Repetition",
          "mins": 11,
          "objectives": [
            "Write if, if-else, else-if, and switch-case constructs to choose between branches.",
            "Select the right loop (for, for-in, while, do-while) for a repetition task.",
            "Trace how break, continue, and the conditional operators affect a program's output."
          ],
          "topics": [
            {
              "title": "Branching with if & switch",
              "body": [
                "Decision-making constructs evaluate a condition before running code: if runs its block only when the condition is true, if-else adds a fallback, else-if ladders test several conditions in order, and switch-case compares one value against several cases.",
                "In a switch, the matching case runs and break exits the switch, while default handles values that match no case."
              ],
              "visual": {
                "type": "flow",
                "title": "Following an if / else-if ladder",
                "hint": "Click a step to see what happens.",
                "steps": [
                  {
                    "label": "Test condition 1",
                    "meta": "if",
                    "detail": "Evaluate the first condition. If true, run its block and skip the rest."
                  },
                  {
                    "label": "Test condition 2",
                    "meta": "else if",
                    "detail": "Checked only when the earlier condition was false. More else-if branches can follow."
                  },
                  {
                    "label": "Fallback block",
                    "meta": "else",
                    "detail": "Runs when every condition above was false."
                  },
                  {
                    "label": "Compare one value",
                    "meta": "switch",
                    "detail": "Each case is compared with the switch value; the matching case runs."
                  },
                  {
                    "label": "Exit or handle default",
                    "meta": "break / default",
                    "detail": "break exits the switch; default runs when no case matches."
                  }
                ]
              }
            },
            {
              "title": "Conditional & Null-Aware Operators",
              "body": [
                "Dart also provides the conditional operator condition ? expr1 : expr2, which picks one of two expressions based on a true or false condition.",
                "The null-aware operator expr1 ?? expr2 returns expr2 when expr1 is null, otherwise it keeps expr1. Both are compact expressions that produce a value you can assign or print."
              ],
              "visual": {
                "type": "compare",
                "title": "Pick a value in one expression",
                "hint": "Click a side to compare the two operators.",
                "left": {
                  "title": "condition ? a : b",
                  "tagline": "Conditional operator",
                  "points": [
                    "Tests a true/false condition",
                    "Returns a when true, b when false",
                    "Example: score >= 75 ? 'Pass' : 'Fail'"
                  ]
                },
                "right": {
                  "title": "a ?? b",
                  "tagline": "Null-aware operator",
                  "points": [
                    "Checks whether a is null",
                    "Returns a when not null, otherwise b",
                    "Example: name ?? 'Guest'"
                  ]
                },
                "note": "Use ?: for branching on a boolean and ?? for falling back when a value is null."
              }
            },
            {
              "title": "Loops: for, while & do-while",
              "body": [
                "Loops repeat instructions: for and for-in iterate over a range or a collection, while checks the condition before each iteration, and do-while runs the body at least once because it checks the condition after.",
                "A counted for loop tracks an index, for-in visits each item directly, and while suits an unknown number of repeats."
              ],
              "visual": {
                "type": "order",
                "title": "How a do-while runs",
                "hint": "Click the steps in the order they execute.",
                "prompt": "Put the do-while execution steps in order.",
                "steps": [
                  "Initialize count = 0",
                  "Run the body: count++",
                  "Evaluate the condition count < 3",
                  "Condition is true: repeat the body",
                  "Condition is false: exit the loop"
                ]
              }
            },
            {
              "title": "break, continue & Choosing a Loop",
              "body": [
                "Use break to leave a loop early and continue to skip to the next iteration.",
                "Choosing the right loop keeps code clearer: for-in when you only need each item, a counted for or while when you track an index or an unknown number of repeats, and do-while when the body must run once before the first test."
              ],
              "code": {
                "caption": "Try it — branching and looping",
                "code": "void main() {\n  for (int i = 1; i <= 5; i++) {\n    if (i % 2 == 0) {\n      print('$i is even');\n    } else {\n      print('$i is odd');\n    }\n  }\n  int count = 0;\n  do {\n    count++;\n  } while (count < 3);\n  print('count = $count');\n}"
              },
              "visual": {
                "type": "cards",
                "title": "Loop controls & choices",
                "hint": "Click a card to flip it.",
                "cards": [
                  {
                    "front": "break",
                    "back": "Leaves the loop immediately."
                  },
                  {
                    "front": "continue",
                    "back": "Skips the rest of the current iteration and moves to the next one."
                  },
                  {
                    "front": "for-in",
                    "back": "Visits each item of a collection directly, without an index."
                  },
                  {
                    "front": "for / while",
                    "back": "for counts a range; while tests the condition before each iteration and may run zero times."
                  },
                  {
                    "front": "do-while",
                    "back": "Tests the condition after the body, so the body always runs at least once."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "if, if-else, else-if, and switch-case choose which code runs based on a condition.",
            "condition ? a : b and a ?? b are compact expressions for choosing a value.",
            "for and for-in iterate ranges or collections; while tests first; do-while runs at least once.",
            "break exits a loop early; continue skips to the next iteration."
          ],
          "check": {
            "question": "Which loop always runs its body at least once, even when its condition is false from the start?",
            "options": [
              "for",
              "while",
              "do-while",
              "for-in"
            ],
            "answer": 2,
            "explain": "do-while checks its condition after running the body, so the body executes once before the first test. while, for, and for-in test before the first iteration."
          }
        },
        {
          "title": "Collections, Generics & Functions",
          "mins": 12,
          "objectives": [
            "Create and inspect fixed-length and growable Lists using properties such as first, last, length, and reversed.",
            "Store and look up key-value data in a Map.",
            "Apply generics for type safety and write reusable functions with parameters and return values."
          ],
          "topics": [
            {
              "title": "Lists: Ordered Collections",
              "body": [
                "A List is Dart's ordered collection, equivalent to an array in other languages. A literal such as [1, 2, 3] creates a growable list, while List.filled(3, 0) creates a fixed-length list that cannot change size.",
                "Growable lists can grow and shrink. Useful properties include first, last, length, isEmpty, isNotEmpty, reversed, and single; indexes start at 0, so scores[1] is the second item, and single throws unless the list has exactly one element."
              ],
              "code": {
                "caption": "Try it — loops and lists",
                "code": "void main() {\n  final scores = <int>[80, 92, 75];\n  for (int i = 0; i < scores.length; i++) {\n    print('Student ${i + 1}: ${scores[i]}');\n  }\n  int total = 0;\n  for (final s in scores) total += s;\n  print('Average = ${total / scores.length}');\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Trace list access",
                "hint": "Step through each expression on scores.",
                "caption": "Trace list access on scores = <int>[80, 92, 75]",
                "columns": [
                  "expression",
                  "result"
                ],
                "rows": [
                  {
                    "line": "final scores = <int>[80, 92, 75];",
                    "values": {
                      "expression": "scores",
                      "result": "[80, 92, 75]"
                    },
                    "note": "A growable list literal of ints."
                  },
                  {
                    "line": "scores[0]",
                    "values": {
                      "expression": "scores[0]",
                      "result": "80"
                    },
                    "note": "Indexes start at 0, so this is the first item."
                  },
                  {
                    "line": "scores[1]",
                    "values": {
                      "expression": "scores[1]",
                      "result": "92"
                    },
                    "note": "The second item."
                  },
                  {
                    "line": "scores.last",
                    "values": {
                      "expression": "scores.last",
                      "result": "75"
                    },
                    "note": "Same as scores[2]."
                  },
                  {
                    "line": "scores.single",
                    "values": {
                      "expression": "scores.single",
                      "result": "throws"
                    },
                    "note": "single only works when the list has exactly one element."
                  }
                ]
              }
            },
            {
              "title": "Maps: Key-Value Data",
              "body": [
                "A Map stores key-value pairs. Declare it with a map literal such as {'key': 'value'} or with the Map constructor.",
                "Keys identify their values, so a Map suits records like a student name mapped to a score. Read and update entries with map['key']; assigning to a key adds it if missing or replaces the old value."
              ],
              "code": {
                "caption": "Try it — creating and updating a Map",
                "code": "void main() {\n  final grades = <String, int>{'Ada': 95, 'Lin': 88};\n  grades['Jiro'] = 91;              // add a new key-value pair\n  grades['Lin'] = 90;               // update an existing key\n\n  for (final entry in grades.entries) {\n    print('${entry.key}: ${entry.value}');\n  }\n}"
              },
              "visual": {
                "type": "compare",
                "title": "List vs Map",
                "hint": "Click a side to focus it.",
                "left": {
                  "title": "List",
                  "tagline": "Ordered · index-based",
                  "points": [
                    "Access by number: scores[1]",
                    "Created with [1, 2, 3] or List.filled(3, 0)",
                    "Keeps order: first, last, reversed",
                    "Good for sequences such as scores"
                  ]
                },
                "right": {
                  "title": "Map",
                  "tagline": "Key-value lookup",
                  "points": [
                    "Access by key: user['name']",
                    "Created with {'key': 'value'} or Map()",
                    "Keys are unique; values can repeat",
                    "Good for records such as name → score"
                  ]
                },
                "note": "Add generics like List<int> or Map<String, int> to keep either collection type-safe."
              }
            },
            {
              "title": "Generics & Type Safety",
              "body": [
                "Generics make collections type-safe by restricting the values they hold — for example List<int>, List<String>, or Map<String, int>.",
                "The compiler then rejects adding a value of the wrong type, so mistakes surface while writing code instead of later at runtime. Typed collections also make code easier to read because the element type is visible in the declaration."
              ],
              "visual": {
                "type": "sort",
                "title": "Match the value to its collection type",
                "hint": "Pick the type that accepts the value.",
                "prompt": "Sort each value into the collection that accepts it.",
                "categories": [
                  "List<int>",
                  "List<String>",
                  "Map<String, int>"
                ],
                "items": [
                  {
                    "text": "80, 92, 75",
                    "category": 0,
                    "explain": "List<int> holds whole numbers."
                  },
                  {
                    "text": "'Ada', 'Lin'",
                    "category": 1,
                    "explain": "List<String> holds text values."
                  },
                  {
                    "text": "'Math': 90",
                    "category": 2,
                    "explain": "Map<String, int> maps text keys to integer scores."
                  },
                  {
                    "text": "0, 1, 2",
                    "category": 0,
                    "explain": "Still integers, so List<int> accepts them."
                  },
                  {
                    "text": "The single string 'Flutter'",
                    "category": 1,
                    "explain": "A text value belongs in List<String>."
                  }
                ]
              }
            },
            {
              "title": "Functions & Random Numbers",
              "body": [
                "Functions are reusable blocks of statements. A function declares a return type, a name, and parameters, returns a value with return, and is called from other code.",
                "Organizing a program into functions makes it readable, reusable, and easier to maintain. Dart's Random() constructor from dart:math generates random numbers, and nextInt(bound) returns a value from 0 to bound - 1 — handy for games and quick demos."
              ],
              "code": {
                "caption": "Try it — a typed function and Random()",
                "code": "import 'dart:math';\n\nint add(int a, int b) {\n  return a + b;\n}\n\nvoid main() {\n  print('3 + 4 = ${add(3, 4)}');\n  final roll = Random().nextInt(6) + 1; // 1 to 6\n  print('Dice roll: $roll');\n}"
              },
              "visual": {
                "type": "flow",
                "title": "How a function call works",
                "hint": "Click a step to inspect it.",
                "steps": [
                  {
                    "label": "Define the function",
                    "meta": "declaration",
                    "detail": "For example: int add(int a, int b) { return a + b; } — return type, name, and parameters."
                  },
                  {
                    "label": "Call it with arguments",
                    "meta": "add(3, 4)",
                    "detail": "The call passes values into the function's parameters."
                  },
                  {
                    "label": "Body runs",
                    "meta": "statements",
                    "detail": "The function executes its statements using the parameter values."
                  },
                  {
                    "label": "Return a value",
                    "meta": "return",
                    "detail": "return sends a result back to the code that called the function."
                  },
                  {
                    "label": "Caller uses the result",
                    "meta": "reuse",
                    "detail": "Print it, store it, or pass it on — functions keep code readable and reusable."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "A List is ordered and 0-indexed; fixed-length lists cannot change size, growable lists can.",
            "List properties include first, last, length, isEmpty, isNotEmpty, reversed, and single.",
            "A Map stores key-value pairs and is created with a literal or the Map constructor.",
            "Generics like List<int> and Map<String, int> restrict a collection to one value type.",
            "Functions package reusable statements with parameters and a return value; Random() from dart:math generates random numbers."
          ],
          "check": {
            "question": "Given final scores = <int>[80, 92, 75]; which expression evaluates to 92?",
            "options": [
              "scores.first",
              "scores[1]",
              "scores.last",
              "scores.single"
            ],
            "answer": 1,
            "explain": "List indexes start at 0, so scores[0] is 80, scores[1] is 92, and scores.last is 75. single would throw here because the list has three elements, not one."
          }
        }
      ],
      "flashcards": [
        {
          "front": "What language does Flutter use?",
          "back": "Dart — an open-source, statically typed language from Google with type inference and sound null safety.",
          "hint": "It powers Flutter apps and can also compile to JavaScript for the web."
        },
        {
          "front": "What is the entry point of a Dart program?",
          "back": "The main() function.",
          "hint": "Every Dart program starts executing in one special function."
        },
        {
          "front": "Final vs const in Dart?",
          "back": "Both prevent reassignment: const is set at compile time, final can be set once at runtime.",
          "hint": "One is fixed before the program runs; the other is assigned once while running."
        },
        {
          "front": "List vs Map?",
          "back": "A List is an ordered collection of items; a Map stores key-value pairs.",
          "hint": "One uses numeric indexes, the other uses keys."
        },
        {
          "front": "What do generics like List<int> do?",
          "back": "They enforce type safety — the collection can hold only that data type.",
          "hint": "Think about what the angle-bracket part restricts."
        },
        {
          "front": "What does the ~/ operator do in Dart?",
          "back": "It divides two numbers and returns the integer quotient (7 ~/ 2 == 3).",
          "hint": "It is division with a tilde — expect a whole number, not a decimal."
        },
        {
          "front": "How do int.parse() and int.tryParse() differ?",
          "back": "int.parse() throws a FormatException on invalid text, while int.tryParse() safely returns null so you can handle bad user input without crashing.",
          "hint": "Think about what happens if a user types 'abc' instead of '42'."
        },
        {
          "front": "What does the ?? null-aware operator do in Dart?",
          "back": "a ?? b returns a when a is not null, and falls back to b when a is null (for example name ?? 'Guest').",
          "hint": "Use it to provide a default value for a nullable variable."
        }
      ],
      "quiz": [
        {
          "q": "Which function is the entry point of a Dart program?",
          "options": [
            "main()",
            "start()",
            "run()",
            "init()"
          ],
          "answer": 0,
          "explain": "Dart starts executing a program from main()."
        },
        {
          "q": "Which operator returns the integer quotient in Dart?",
          "options": [
            "/",
            "~/",
            "%",
            "//"
          ],
          "answer": 1,
          "explain": "~/ divides and returns an integer result, while / produces a double and % returns the remainder."
        },
        {
          "q": "Which Dart collection stores key-value pairs?",
          "options": [
            "List",
            "Set",
            "Map",
            "Queue"
          ],
          "answer": 2,
          "explain": "A Map is a collection of key-value pairs; a List is an ordered collection accessed by index."
        },
        {
          "q": "When should you prefer int.tryParse() over int.parse()?",
          "options": [
            "When input is guaranteed valid",
            "When handling unpredictable user input",
            "When parsing a double",
            "When printing output"
          ],
          "answer": 1,
          "explain": "tryParse returns null on invalid input instead of throwing a FormatException."
        },
        {
          "q": "What does this Dart code print?\n\nfinal nums = <int>[4, 8, 15];\nint sum = 0;\nfor (final n in nums) {\n  if (n > 10) continue;\n  sum += n;\n}\nprint(sum);",
          "options": [
            "4",
            "12",
            "15",
            "27"
          ],
          "answer": 1,
          "explain": "The for-in loop visits 4, 8, and 15. When n is 15 the condition n > 10 is true, so continue skips the addition. Only 4 + 8 = 12 is added to sum."
        },
        {
          "q": "What is the key difference between final and const in Dart?",
          "options": [
            "final variables can be reassigned later; const cannot",
            "const is fixed at compile time; final can be set once at runtime",
            "final works only for numbers; const works only for Strings",
            "There is no difference between final and const"
          ],
          "answer": 1,
          "explain": "Neither can be reassigned after initialization: const requires a value known at compile time, while final can hold a value computed once at runtime."
        },
        {
          "q": "What does this Dart code print?\n\nString? nickname;\nprint(nickname ?? 'Guest');",
          "options": [
            "null",
            "Guest",
            "nickname",
            "A runtime error"
          ],
          "answer": 1,
          "explain": "Nullable variables default to null. The ?? operator returns the right-hand fallback ('Guest') whenever the left-hand expression is null."
        },
        {
          "q": "Why declare a collection with generics such as List<int> scores = [80, 92];?",
          "options": [
            "It lets the list mix integers and strings freely",
            "It makes the list fixed-length so items cannot be added",
            "It enforces type safety so the compiler rejects values that are not ints",
            "It sorts the numbers automatically"
          ],
          "answer": 2,
          "explain": "Generics restrict a collection to a specific element type, catching wrong-type insertions at compile time instead of failing later at runtime."
        }
      ],
      "labLessons": [
        {
          "kind": "Installation",
          "title": "Install the Dart SDK & VS Code",
          "mins": 15,
          "objective": "Install the Dart SDK and Visual Studio Code, add the Dart extension, and verify the toolchain from the terminal.",
          "materials": [
            "Computer running Windows, macOS, or Linux",
            "Dart SDK installer from dart.dev/get-dart (or the Flutter SDK, which bundles Dart)",
            "Visual Studio Code from code.visualstudio.com",
            "Terminal or command prompt",
            "Dart extension from the VS Code Extensions view"
          ],
          "steps": [
            "Download the Dart SDK from dart.dev/get-dart and run the installer for your system (MSI on Windows, PKG or Homebrew on macOS, apt or the zip archive on Linux).",
            "Finish the installer with the default options, then close and reopen your terminal so the PATH update takes effect.",
            "Verify the install by running 'dart --version' — the terminal should print a Dart SDK version such as 3.x.",
            "Install Visual Studio Code from code.visualstudio.com, open it, and install the official 'Dart' extension from the Extensions view.",
            "Create a folder named dart_lab, open it in VS Code, and confirm the Dart extension activates and shows the SDK in the status bar.",
            "Open a terminal inside VS Code (Terminal > New Terminal) and run 'dart --version' again to confirm the editor uses the same SDK."
          ],
          "safety": "Tip: Download Dart and VS Code only from the official sites above, and let the installer update your user PATH rather than editing system files by hand."
        },
        {
          "kind": "Installation",
          "title": "Install Flutter SDK & Set Up an Emulator/Device",
          "mins": 25,
          "objective": "Install the Flutter SDK, prepare an Android emulator or physical device, and confirm everything is ready with flutter doctor.",
          "materials": [
            "Flutter SDK from docs.flutter.dev/get-started/install",
            "Git, which the Flutter setup requires",
            "Android Studio from developer.android.com/studio with the Android SDK and an emulator image (or a physical Android phone with USB debugging)",
            "Terminal or command prompt",
            "Visual Studio Code with the Flutter extension (optional)"
          ],
          "steps": [
            "Download the Flutter SDK archive for your OS from docs.flutter.dev/get-started/install and extract it to a folder you own, for example a 'flutter' folder inside your user directory.",
            "Add the Flutter 'bin' folder to your PATH, then reopen the terminal and run 'flutter --version' to confirm it responds.",
            "Run 'flutter doctor' and read the checklist — it reports the Flutter SDK, the Android toolchain, and connected devices.",
            "Install Android Studio, then use the SDK Manager to install an Android SDK and create a virtual device (AVD) in the Device Manager.",
            "Start the emulator, or connect an Android phone with USB debugging enabled, and run 'flutter devices' to confirm the device is listed.",
            "If flutter doctor asks about Android licenses, run 'flutter doctor --android-licenses' to accept them, then run 'flutter doctor' again until the Android toolchain shows a green check."
          ],
          "safety": "Tip: Flutter downloads large SDK and emulator files, so keep several GB free and a stable connection. Download only from flutter.dev and developer.android.com."
        },
        {
          "kind": "Laboratory",
          "title": "Run Your First Dart Console Program",
          "mins": 20,
          "objective": "Create a main.dart file, run it from the terminal, and confirm that Dart prints output correctly.",
          "materials": [
            "Dart SDK installed (dart --version works)",
            "Visual Studio Code or any text editor",
            "Terminal or command prompt",
            "Project folder named dart_lab"
          ],
          "steps": [
            "Open your dart_lab folder in VS Code and create a new file named main.dart.",
            "Write a main() function that calls print('Hello World!'); and save the file.",
            "Open the integrated terminal in dart_lab and run 'dart main.dart'.",
            "Confirm the terminal prints 'Hello World!' and the program exits without errors.",
            "Use string interpolation to print a second message, for example int year = 2026; print('Hello from $year'); then rerun 'dart main.dart'.",
            "Import dart:io and add a stdout.write() statement to see how it prints without a trailing newline."
          ],
          "safety": "Tip: Keep your files inside your own project folder and save before running. A missing semicolon or misspelled file name is the most common first error — read the message carefully."
        },
        {
          "kind": "Laboratory",
          "title": "Safe Input & Average Calculator",
          "mins": 25,
          "objective": "Extend your console program to read two numbers safely with stdin.readLineSync() and int.tryParse(), then compute and print their sum and average.",
          "materials": [
            "Project folder with a working main.dart (or a new file named input_calc.dart)",
            "Dart SDK installed (dart --version works)",
            "VS Code and a terminal",
            "Notes or paper for planning test inputs"
          ],
          "steps": [
            "Create input_calc.dart in your project folder with an empty main() function.",
            "Prompt for two numbers with stdout.write() from dart:io, reading each line with stdin.readLineSync() and converting it with int.tryParse().",
            "If either tryParse result is null, print a helpful message such as 'Invalid input: please enter whole numbers.' and return without using !.",
            "Otherwise compute and print the sum and the average using / so the average is a double (for inputs 4 and 6, print 10 and 5.0).",
            "Run 'dart input_calc.dart' and test the valid case with 4 and 6; confirm the sum is 10 and the average is 5.0.",
            "Rerun the program and enter abc and 6 to confirm the helpful error prints instead of crashing."
          ],
          "safety": "Tip: Always check the result of tryParse before doing arithmetic — using ! on null input crashes the program. Do not modify files outside your project folder."
        },
        {
          "kind": "Templates",
          "title": "Dart Code Templates",
          "mins": 5,
          "objective": "Copy-paste ready starters — from Hello, World! up to loops — for your labs and the Programming playground.",
          "materials": [
            "Code editor or IDE",
            "Programming playground on this site"
          ],
          "steps": [],
          "safety": "Tip: paste a template, tweak it, and run it to see the result.",
          "templates": [
            {
              "title": "Hello, World!",
              "caption": "Print a greeting",
              "code": "void main() {\n  print('Hello, World!');\n}"
            },
            {
              "title": "Variables & Output",
              "caption": "Store values and print them",
              "code": "void main() {\n  String name = 'Jiro';\n  int age = 20;\n  double height = 1.75;\n\n  print('Name: $name');\n  print('Age: $age');\n  print('Height: $height');\n}"
            },
            {
              "title": "Read Input",
              "caption": "Ask for a name and greet the user safely",
              "code": "import 'dart:io';\n\nvoid main() {\n  stdout.write('Enter your name: ');\n  String name = stdin.readLineSync() ?? 'Guest';\n  print('Hello, $name!');\n}"
            },
            {
              "title": "If / Else",
              "caption": "Check whether a number is positive, negative, or zero",
              "code": "import 'dart:io';\n\nvoid main() {\n  stdout.write('Enter a number: ');\n  int number = int.parse(stdin.readLineSync()!);\n\n  if (number > 0) {\n    print('$number is positive.');\n  } else if (number < 0) {\n    print('$number is negative.');\n  } else {\n    print('The number is zero.');\n  }\n}"
            },
            {
              "title": "For Loop",
              "caption": "Count from 1 to 5",
              "code": "void main() {\n  for (int i = 1; i <= 5; i++) {\n    print('Count: $i');\n  }\n}"
            },
            {
              "title": "While Loop",
              "caption": "Count down from 5 to 1",
              "code": "void main() {\n  int count = 5;\n\n  while (count >= 1) {\n    print('Countdown: $count');\n    count--;\n  }\n\n  print('Liftoff!');\n}"
            },
            {
              "title": "Safe Input with tryParse",
              "caption": "Parse two numbers without crashing on bad text",
              "code": "import 'dart:io';\n\nvoid main() {\n  stdout.write('First number: ');\n  final a = int.tryParse(stdin.readLineSync() ?? '');\n  stdout.write('Second number: ');\n  final b = int.tryParse(stdin.readLineSync() ?? '');\n\n  if (a == null || b == null) {\n    print('Invalid input: please enter whole numbers.');\n    return;\n  }\n  print('Sum: ${a + b}, Average: ${(a + b) / 2}');\n}"
            },
            {
              "title": "Lists, Maps & Functions",
              "caption": "Compute an average score using a typed function",
              "code": "double average(List<int> scores) {\n  int total = 0;\n  for (final s in scores) total += s;\n  return total / scores.length;\n}\n\nvoid main() {\n  final grades = <String, int>{'Ada': 95, 'Lin': 88, 'Jiro': 91};\n  final scores = grades.values.toList();\n  print('Students: ${grades.keys.join(', ')}');\n  print('Average: ${average(scores).toStringAsFixed(1)}');\n}"
            }
          ]
        }
      ]
    },
    "midterm": null,
    "prefinals": null,
    "finals": null
  }
};
