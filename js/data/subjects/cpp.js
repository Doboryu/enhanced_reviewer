/* ============================================================
   SUBJECT — Intermediate Programming (C++)
   Prelim populated from source material; other terms are null (blank).
   Includes labLessons (installation, laboratory, and templates).
   ============================================================ */

export const cpp = {
  "id": "cpp",
  "name": "Intermediate Programming",
  "track": "C++",
  "code": "IT 103",
  "format": "LEC + LAB",
  "desc": "Strengthen your programming fundamentals in C++ — arrays, functions, cmath, overloading, and recursion.",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Arrays & 2D Arrays",
          "mins": 11,
          "objectives": [
            "Declare, initialize, and index a one-dimensional C++ array correctly.",
            "Use a loop to fill or traverse every element of an array without going out of bounds.",
            "Declare and access elements of a two-dimensional array using row and column indexes."
          ],
          "topics": [
            {
              "title": "Array Basics: Declare & Initialize",
              "body": [
                "An array stores multiple items of the same type in a contiguous block of memory, divided into slots. Declare it with a type, a name, and a size — int a[5]; — and initialize it with a comma-separated list in braces, like int a[5] = {1, 2, 3, 4, 5};.",
                "If you supply fewer initializers than the size, the remaining elements are set to zero, so int a[5] = {1, 2, 3}; ends with two zeros."
              ],
              "code": {
                "caption": "Declaring and initializing arrays",
                "code": "int a[5];                          // five uninitialized ints\nint b[5] = {1, 2, 3, 4, 5};        // all five initialized\nint c[5] = {1, 2, 3};              // remaining slots become 0"
              },
              "visual": {
                "type": "layers",
                "title": "int b[5] = {11, 45, 62, 70, 88}",
                "hint": "Click a slot to see its index and value.",
                "layers": [
                  {
                    "label": "11",
                    "meta": "b[0] · index 0 · first",
                    "detail": "The first slot sits at index 0. b[0] is 11."
                  },
                  {
                    "label": "45",
                    "meta": "b[1] · index 1",
                    "detail": "b[1] is 45 — one slot after the first."
                  },
                  {
                    "label": "62",
                    "meta": "b[2] · index 2",
                    "detail": "b[2] is 62, the middle element of the five."
                  },
                  {
                    "label": "70",
                    "meta": "b[3] · index 3",
                    "detail": "b[3] is 70. The index is 3, not 4."
                  },
                  {
                    "label": "88",
                    "meta": "b[4] · index 4 · last",
                    "detail": "b[4] is 88 — the last valid slot, at size - 1."
                  }
                ]
              }
            },
            {
              "title": "Indexing, Bounds & Loop Traversal",
              "body": [
                "Each element is accessed by an index (subscript) starting at 0 and ending at size - 1. In int b[5] = {11, 45, 62, 70, 88}; the element b[3] is 70 and the last element is b[4].",
                "Accessing b[5] or a negative index is out of bounds — C++ does not check array bounds for you, so the result is undefined behavior. Loops pair naturally with arrays: for (int i = 0; i < 5; i++) cout << b[i] << endl; visits every slot once."
              ],
              "code": {
                "caption": "Try it — 1D array and loop",
                "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x[3] = {10, 20, 30};\n    cout << x[1] << endl;                 // 20\n    for (int i = 0; i < 3; i++) {\n        cout << x[i] << \" \";             // 10 20 30\n    }\n    cout << endl;\n    return 0;\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Trace a loop over b[5]",
                "hint": "Step through each visit to the array.",
                "caption": "for (int i = 0; i < 5; i++) cout << b[i] << endl;",
                "columns": [
                  "i",
                  "b[i]",
                  "output"
                ],
                "rows": [
                  {
                    "line": "i = 0; cout << b[0] << endl;",
                    "values": {
                      "i": "0",
                      "b[i]": "11",
                      "output": "11"
                    },
                    "note": "First pass: prints b[0] = 11, then i++ makes i = 1."
                  },
                  {
                    "line": "i = 1; cout << b[1] << endl;",
                    "values": {
                      "i": "1",
                      "b[i]": "45",
                      "output": "11 45"
                    },
                    "note": "Prints b[1] = 45, then i becomes 2."
                  },
                  {
                    "line": "i = 2; cout << b[2] << endl;",
                    "values": {
                      "i": "2",
                      "b[i]": "62",
                      "output": "11 45 62"
                    },
                    "note": "Prints b[2] = 62, then i becomes 3."
                  },
                  {
                    "line": "i = 3; cout << b[3] << endl;",
                    "values": {
                      "i": "3",
                      "b[i]": "70",
                      "output": "11 45 62 70"
                    },
                    "note": "Prints b[3] = 70, then i becomes 4."
                  },
                  {
                    "line": "i = 4; cout << b[4] << endl;",
                    "values": {
                      "i": "4",
                      "b[i]": "88",
                      "output": "11 45 62 70 88"
                    },
                    "note": "Last pass: i becomes 5, so 5 < 5 is false and the loop stops."
                  }
                ]
              }
            },
            {
              "title": "Two-Dimensional Arrays",
              "body": [
                "A two-dimensional array is a table of rows and columns: int a[3][4]; has 3 rows and 4 columns, 12 slots in total. Access an element with two indexes, a[row][col]. In int a[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}}; the value a[1][2] is 7.",
                "Nested loops are the standard way to process a 2D array: the outer loop walks the rows (for (int r = 0; r < 3; r++)) and the inner loop walks the columns (for (int c = 0; c < 4; c++)), reaching every a[r][c] once."
              ],
              "code": {
                "caption": "Try it — 2D array",
                "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};\n    cout << a[1][2] << endl;              // 7\n    cout << a[2][0] << endl;              // 9\n    return 0;\n}"
              },
              "visual": {
                "type": "compare",
                "title": "1D array vs 2D array",
                "hint": "Click a side to focus it.",
                "left": {
                  "title": "1D array",
                  "tagline": "int x[3];",
                  "points": [
                    "One index: x[i]",
                    "Slots laid out in a single row",
                    "One loop walks every element",
                    "Valid indexes: 0 to size - 1"
                  ]
                },
                "right": {
                  "title": "2D array",
                  "tagline": "int a[3][4];",
                  "points": [
                    "Two indexes: a[row][col]",
                    "3 rows × 4 columns = 12 slots",
                    "Nested loops walk rows, then columns",
                    "a[1][2] is row 1, column 2 = 7"
                  ]
                },
                "note": "Both store elements contiguously; a 2D array simply gives each slot a row and a column coordinate."
              }
            }
          ],
          "keyPoints": [
            "An array is a contiguous block of same-type slots accessed by index from 0 to size - 1.",
            "int a[5] = {1, 2, 3}; zero-fills the remaining elements.",
            "Loop variables make natural array indexes; never read or write past size - 1.",
            "A 2D array a[rows][cols] is a table accessed as a[row][col], usually with nested loops."
          ],
          "check": {
            "question": "For int a[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};, what is a[2][1]?",
            "options": [
              "6",
              "8",
              "10",
              "12"
            ],
            "answer": 2,
            "explain": "Row 2 (third row) is {9,10,11,12}; column 1 (second value) is 10. Indexes start at 0."
          }
        },
        {
          "title": "Functions & Parameters",
          "mins": 11,
          "objectives": [
            "Write a function with a return type, name, parameter list, and body.",
            "Distinguish parameters from arguments and explain the difference between parameterized and non-parameterized functions.",
            "Use a function prototype to declare a function before calling it from main()."
          ],
          "topics": [
            {
              "title": "Function Anatomy",
              "body": [
                "A function is a group of statements that performs a particular task. Functions make code reusable, easier to test, and easier to change; every C++ program has at least one — main(), where execution begins.",
                "Syntax: return_type function_name(parameter list) { body }. The return type declares what the function sends back (int, double, or void for nothing). A non-void function must return a matching value on every path; a void function performs an action, such as printing, without sending a result back."
              ],
              "visual": {
                "type": "flow",
                "title": "How a function call runs",
                "hint": "Click a step to follow the call.",
                "steps": [
                  {
                    "label": "Call",
                    "meta": "main()",
                    "detail": "main() calls addNumbers(50, 25). Execution pauses at the call."
                  },
                  {
                    "label": "Bind arguments",
                    "meta": "entry",
                    "detail": "50 and 25 are copied into the formal parameters x and y."
                  },
                  {
                    "label": "Run body",
                    "meta": "execute",
                    "detail": "The statements in addNumbers run with x = 50 and y = 25."
                  },
                  {
                    "label": "Return value",
                    "meta": "exit",
                    "detail": "return x + y sends 75 back; a void function returns nothing."
                  },
                  {
                    "label": "Resume caller",
                    "meta": "back in main()",
                    "detail": "main() continues with the returned value 75."
                  }
                ]
              }
            },
            {
              "title": "Parameters vs Arguments",
              "body": [
                "Parameters are the variables that receive arguments when a function is called. The parameter list in the definition is the formal parameter list; the values you pass at the call site are the arguments. Formal parameters are created on entry to the function and destroyed on exit.",
                "Separate multiple parameters with commas. Calling addNumbers(50, 25) passes 50 and 25 as arguments, which are copied into the parameters x and y inside the function."
              ],
              "visual": {
                "type": "cards",
                "title": "Function vocabulary",
                "hint": "Click a card to flip it.",
                "cards": [
                  {
                    "front": "Function",
                    "back": "A named group of statements that performs a task; main() is where execution starts."
                  },
                  {
                    "front": "Return type",
                    "back": "What the function sends back: int, double, or void for nothing."
                  },
                  {
                    "front": "Parameter (formal)",
                    "back": "A variable in the function definition that receives a value when the function is called."
                  },
                  {
                    "front": "Argument",
                    "back": "The actual value passed at the call site, such as 50 and 25 in addNumbers(50, 25)."
                  },
                  {
                    "front": "void",
                    "back": "Means the function returns nothing; it just performs an action such as printing."
                  },
                  {
                    "front": "Prototype",
                    "back": "A declaration ending in ; that tells the compiler the name, return type, and parameters before the body."
                  }
                ]
              }
            },
            {
              "title": "Prototypes & Parameterized Functions",
              "body": [
                "Declare or prototype a function before calling it. A function declaration (prototype), such as int addNumbers(int x, int y);, tells the compiler the function's name, return type, and parameter types, and ends with a semicolon. The definition holds the body, so prototypes let you place definitions below main().",
                "Parameterized functions take arguments to customize their behavior (addNumbers(5, 3) returns 8); non-parameterized functions take no arguments (greet() just performs its task). Keeping functions focused on a single task keeps programs readable and reusable."
              ],
              "code": {
                "caption": "Try it — functions with and without parameters",
                "code": "#include <iostream>\nusing namespace std;\n\nint addNumbers(int x, int y);   // prototype\nvoid greet() { cout << \"Hello!\" << endl; }\n\nint addNumbers(int x, int y) {\n    return x + y;\n}\n\nint main() {\n    greet();                       // non-parameterized\n    cout << addNumbers(50, 25) << endl;   // 75\n    return 0;\n}"
              },
              "visual": {
                "type": "compare",
                "title": "Parameterized vs non-parameterized",
                "hint": "Click either side to compare.",
                "left": {
                  "title": "Parameterized",
                  "tagline": "Takes arguments",
                  "points": [
                    "Has a non-empty parameter list",
                    "addNumbers(5, 3) returns 8",
                    "Behavior changes with the arguments passed",
                    "Arguments are copied into parameters on entry"
                  ]
                },
                "right": {
                  "title": "Non-parameterized",
                  "tagline": "Takes no arguments",
                  "points": [
                    "Empty parameter list: greet()",
                    "Does one fixed task, such as printing \"Hello!\"",
                    "Called without passing any values",
                    "Often void when it only performs an action"
                  ]
                },
                "note": "Both still need a return type, and a prototype lets main() call a function whose body appears later."
              }
            }
          ],
          "keyPoints": [
            "Signature: return_type name(parameters) { body }; main() is the entry point.",
            "void means the function returns nothing; a non-void function must return a matching value.",
            "Parameters are variables in the definition; arguments are the values passed at the call.",
            "A prototype announces a function before its body is defined so it can be called earlier.",
            "Parameterized functions customize behavior with arguments; non-parameterized ones take none."
          ],
          "check": {
            "question": "In addNumbers(50, 25), what are 50 and 25 called?",
            "options": [
              "Formal parameters",
              "Arguments",
              "Return values",
              "Return types"
            ],
            "answer": 1,
            "explain": "Values passed at the call site are arguments. The variables x and y that receive them in the definition are the (formal) parameters."
          }
        },
        {
          "title": "cmath & Function Overloading",
          "mins": 10,
          "objectives": [
            "Use common cmath functions such as pow, sqrt, floor, ceil, round, trunc, and abs to compute mathematical results.",
            "Explain the difference between floor, ceil, round, and trunc for positive and negative numbers.",
            "Define overloaded functions that share a name but have different parameter lists, and predict which version the compiler calls."
          ],
          "topics": [
            {
              "title": "Powers, Roots & Rounding Helpers",
              "body": [
                "The cmath (or math.h) library provides mathematical functions; include it with #include <cmath>. pow(base, exponent) raises a number to a power, and sqrt(x) returns the square root. Both return floating-point results, so pow(2, 4) prints 16 and sqrt(25) prints 5.",
                "Rounding helpers differ: floor(x) rounds down to the nearest integer, ceil(x) rounds up, round(x) rounds to the nearest integer (halfway cases away from zero), and trunc(x) simply drops the decimal part toward zero."
              ],
              "visual": {
                "type": "sort",
                "title": "Classify cmath calls",
                "hint": "Pick the right bucket for each call.",
                "prompt": "Sort each cmath call by its purpose.",
                "categories": [
                  "Powers & roots",
                  "Rounding",
                  "Sign & compare"
                ],
                "items": [
                  {
                    "text": "pow(2, 4) → 16",
                    "category": 0,
                    "explain": "pow raises 2 to the power 4 and returns 16."
                  },
                  {
                    "text": "sqrt(25) → 5",
                    "category": 0,
                    "explain": "sqrt returns the square root of 25, which is 5."
                  },
                  {
                    "text": "floor(2.3) → 2",
                    "category": 1,
                    "explain": "floor rounds down to the nearest integer."
                  },
                  {
                    "text": "ceil(2.3) → 3",
                    "category": 1,
                    "explain": "ceil rounds up to the nearest integer."
                  },
                  {
                    "text": "abs(-14) → 14",
                    "category": 2,
                    "explain": "abs removes the sign and returns the absolute value."
                  },
                  {
                    "text": "max(4, 9) → 9",
                    "category": 2,
                    "explain": "max returns the larger of two values."
                  }
                ]
              }
            },
            {
              "title": "Sign, Comparison & Rounding Edge Cases",
              "body": [
                "Sign and comparison helpers: abs(x) returns the absolute value of x, while min(a, b) and max(a, b) return the smaller or larger of two values. For example, abs(-14) is 14, floor(2.3) is 2, ceil(2.3) is 3, round(2.5) is 3, and trunc(-2.7) is -2.",
                "Watch the negatives: floor(-2.7) goes down to -3, while trunc(-2.7) drops the decimal toward zero and gives -2. Read the function name carefully when rounding negative decimals."
              ],
              "visual": {
                "type": "compare",
                "title": "floor() vs trunc()",
                "hint": "Click a side to inspect it.",
                "left": {
                  "title": "floor(x)",
                  "tagline": "rounds down",
                  "points": [
                    "Nearest integer below x",
                    "floor(2.7) = 2",
                    "floor(-2.7) = -3",
                    "Always moves toward negative infinity"
                  ]
                },
                "right": {
                  "title": "trunc(x)",
                  "tagline": "drops the decimals",
                  "points": [
                    "Cuts off the fractional part",
                    "trunc(2.7) = 2",
                    "trunc(-2.7) = -2",
                    "Moves toward zero"
                  ]
                },
                "note": "Both give 2 for positive 2.7 — they differ on negatives. For -2.7, ceil is -2 and round is -3 (halfway cases go away from zero)."
              }
            },
            {
              "title": "Function Overloading",
              "body": [
                "Function overloading lets two or more functions share the same name as long as they have different parameter lists. The compiler picks the matching version from the arguments passed; for instance plusFunc(8, 5) calls the int version while plusFunc(4.3, 6.26) calls the double version.",
                "Overloading is an example of polymorphism: one function name behaves differently depending on the types or number of arguments, while the shared name keeps the code easy to read."
              ],
              "code": {
                "caption": "Try it — cmath and overloading",
                "code": "#include <iostream>\n#include <cmath>\nusing namespace std;\n\nint plusFunc(int x, int y) { return x + y; }\ndouble plusFunc(double x, double y) { return x + y; }\n\nint main() {\n    cout << pow(2, 4) << \" \" << sqrt(25) << endl;   // 16 5\n    cout << floor(2.7) << \" \" << ceil(2.3) << endl;  // 2 3\n    cout << abs(-14) << \" \" << max(4, 9) << endl;    // 14 9\n    cout << plusFunc(8, 5) << \" \" << plusFunc(4.3, 6.26) << endl; // 13 10.56\n    return 0;\n}"
              },
              "visual": {
                "type": "compare",
                "title": "Two overloads of plusFunc",
                "hint": "Click a version to compare.",
                "left": {
                  "title": "plusFunc(int, int)",
                  "tagline": "plusFunc(8, 5) → 13",
                  "points": [
                    "Both parameters are int",
                    "Returns an int",
                    "Chosen when both arguments are integers",
                    "Same name, different parameter list"
                  ]
                },
                "right": {
                  "title": "plusFunc(double, double)",
                  "tagline": "plusFunc(4.3, 6.26) → 10.56",
                  "points": [
                    "Both parameters are double",
                    "Returns a double",
                    "Chosen when the arguments are floating-point values",
                    "Overloading is a form of polymorphism"
                  ]
                },
                "note": "The compiler resolves an overloaded call by matching the arguments to the parameter lists."
              }
            }
          ],
          "keyPoints": [
            "Include <cmath> to use pow, sqrt, floor, ceil, round, trunc, and abs.",
            "floor goes down, ceil goes up, round goes to nearest, trunc chops the decimals toward zero.",
            "pow and sqrt return floating-point values; abs removes the sign; min/max compare two values.",
            "Overloaded functions share a name but differ in parameter lists; the compiler resolves the call by arguments.",
            "Overloading is a form of polymorphism."
          ],
          "check": {
            "question": "What does trunc(-2.7) return?",
            "options": [
              "-3",
              "-2",
              "-2.7",
              "3"
            ],
            "answer": 1,
            "explain": "trunc() drops the decimal part toward zero, so -2.7 becomes -2. floor(-2.7) would be -3."
          }
        },
        {
          "title": "Recursion",
          "mins": 10,
          "objectives": [
            "Explain how a recursive function breaks a problem into smaller sub-problems.",
            "Identify the base case and recursive case in a recursive function such as factorial or nSum.",
            "Trace a simple recursive call and explain why a missing base case causes a stack overflow."
          ],
          "topics": [
            {
              "title": "How Recursion Works",
              "body": [
                "Recursion is a technique in which a function calls itself to break a problem into smaller, simpler sub-problems. Each call works on a smaller piece while waiting for the result of the next call.",
                "Every recursive function needs a base case — the condition where recursion stops and returns a value directly — and a recursive case that reduces the problem toward the base case. If the recursive call does not move closer to the base case, the recursion never ends."
              ],
              "visual": {
                "type": "flow",
                "title": "Recursion: descend, then unwind",
                "hint": "Click a step to follow factorial(5).",
                "steps": [
                  {
                    "label": "Call",
                    "meta": "main()",
                    "detail": "main() calls factorial(5). Since 5 is not 0, the recursive case runs."
                  },
                  {
                    "label": "Descend",
                    "meta": "5 → 4 → 3 → 2 → 1",
                    "detail": "Each call asks for factorial(n - 1), so the problem shrinks by one every time."
                  },
                  {
                    "label": "Base case",
                    "meta": "factorial(0)",
                    "detail": "n == 0 is true, so factorial(0) returns 1 directly. No further calls are made."
                  },
                  {
                    "label": "Unwind",
                    "meta": "multiply back up",
                    "detail": "The pending calls multiply: 1! = 1, 2! = 2, 3! = 6, 4! = 24, 5! = 120."
                  }
                ]
              }
            },
            {
              "title": "Base Case & Recursive Case",
              "body": [
                "Example: factorial(n) returns 1 when n == 0, otherwise it returns n * factorial(n - 1). Calling factorial(5) evaluates 5 * 4 * 3 * 2 * 1 * factorial(0) = 120.",
                "Likewise nSum(n) adds numbers from 1 to n with n + nSum(n - 1), with nSum(1) = 1 as its base case. In both functions the recursive case shrinks the argument by one until the base case is reached."
              ],
              "code": {
                "caption": "Try it — recursion",
                "code": "#include <iostream>\nusing namespace std;\n\nint factorial(int n) {\n    if (n == 0) return 1;        // base case\n    return n * factorial(n - 1); // recursive case\n}\n\nint nSum(int n) {\n    if (n == 1) return 1;        // base case\n    return n + nSum(n - 1);      // recursive case\n}\n\nint main() {\n    cout << \"5! = \" << factorial(5) << endl; // 120\n    cout << \"nSum(4) = \" << nSum(4) << endl;  // 10\n    return 0;\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Trace nSum(3)",
                "hint": "Step through the calls and the returns.",
                "caption": "if (n == 1) return 1; return n + nSum(n - 1);",
                "columns": [
                  "n",
                  "result"
                ],
                "rows": [
                  {
                    "line": "nSum(3) calls nSum(2)",
                    "values": {
                      "n": "3",
                      "result": "waiting"
                    },
                    "note": "3 is not 1, so nSum(3) waits for 3 + nSum(2)."
                  },
                  {
                    "line": "nSum(2) calls nSum(1)",
                    "values": {
                      "n": "2",
                      "result": "waiting"
                    },
                    "note": "2 is not 1, so nSum(2) waits for 2 + nSum(1)."
                  },
                  {
                    "line": "nSum(1) returns 1",
                    "values": {
                      "n": "1",
                      "result": "1"
                    },
                    "note": "Base case n == 1 stops the recursion."
                  },
                  {
                    "line": "nSum(2) returns 2 + 1",
                    "values": {
                      "n": "2",
                      "result": "3"
                    },
                    "note": "Unwinding: 2 + 1 = 3."
                  },
                  {
                    "line": "nSum(3) returns 3 + 3",
                    "values": {
                      "n": "3",
                      "result": "6"
                    },
                    "note": "Back in the first call: 3 + 3 = 6."
                  }
                ]
              }
            },
            {
              "title": "Stack Frames & Stack Overflow",
              "body": [
                "Without a base case, recursive calls never stop; each pending call consumes stack memory for its parameters and return address, eventually causing a stack overflow. A base case that is never reached has the same effect.",
                "Recursion is often clearer than loops for naturally self-similar problems (factorials, sums, traversals), but each call has memory and time overhead — loops are usually cheaper when the structure is simple."
              ],
              "visual": {
                "type": "layers",
                "title": "Call stack for factorial(4)",
                "hint": "Click a frame to see what it is waiting for. Top = most recent call.",
                "layers": [
                  {
                    "label": "factorial(0)",
                    "meta": "top of stack · returns first",
                    "detail": "Base case. Returns 1 immediately; this frame is removed first."
                  },
                  {
                    "label": "factorial(1)",
                    "meta": "waiting",
                    "detail": "Waiting for factorial(0); returns 1 × 1 = 1."
                  },
                  {
                    "label": "factorial(2)",
                    "meta": "waiting",
                    "detail": "Waiting for factorial(1); returns 2 × 1 = 2."
                  },
                  {
                    "label": "factorial(3)",
                    "meta": "waiting",
                    "detail": "Waiting for factorial(2); returns 3 × 2 = 6."
                  },
                  {
                    "label": "factorial(4)",
                    "meta": "bottom · called from main()",
                    "detail": "Waiting for factorial(3); returns 4 × 6 = 24."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "A recursive function calls itself on a smaller sub-problem.",
            "Every recursive function needs a base case that stops the calls and a recursive case that moves toward it.",
            "factorial(n) = n * factorial(n - 1) with factorial(0) = 1; nSum(n) = n + nSum(n - 1).",
            "Missing or unreachable base cases cause infinite recursion and a stack overflow.",
            "Recursion is elegant for self-similar problems but has call overhead compared with loops."
          ],
          "check": {
            "question": "In int factorial(int n) { if (n == 0) return 1; return n * factorial(n - 1); }, which part is the base case?",
            "options": [
              "return n * factorial(n - 1);",
              "if (n == 0) return 1;",
              "The int return type",
              "The call factorial(5) in main()"
            ],
            "answer": 1,
            "explain": "The base case if (n == 0) return 1; stops the recursion. The n * factorial(n - 1) line is the recursive case that moves n toward 0."
          }
        }
      ],
      "flashcards": [
        {
          "front": "How is an array stored in memory?",
          "back": "As a contiguous block of slots, all holding the same data type.",
          "hint": "Think about how neighbouring slots are laid out."
        },
        {
          "front": "What does function overloading mean?",
          "back": "Multiple functions share the same name but have different parameter lists.",
          "hint": "Same name — what differs?"
        },
        {
          "front": "Which cmath function returns the square root?",
          "back": "sqrt().",
          "hint": "It is the opposite of squaring."
        },
        {
          "front": "What two parts must every recursive function have?",
          "back": "A base case (stop condition) and a recursive case (a call that moves toward the base case).",
          "hint": "One stops the calls; one repeats them smaller."
        },
        {
          "front": "What is a function prototype?",
          "back": "A declaration that tells the compiler a function's name, return type, and parameters before the body appears.",
          "hint": "It announces the function and ends with a semicolon."
        },
        {
          "front": "What is the difference between floor() and trunc()?",
          "back": "floor() rounds down to the nearest integer below (so -2.7 becomes -3); trunc() drops the decimal part toward zero (so -2.7 becomes -2).",
          "hint": "Compare them on a negative decimal such as -2.7."
        }
      ],
      "quiz": [
        {
          "q": "What is the index of the first element of a C++ array?",
          "options": [
            "1",
            "0",
            "-1",
            "Depends on the array size"
          ],
          "answer": 1,
          "explain": "C++ array indexes start at 0, so the last index is size - 1."
        },
        {
          "q": "Which cmath function rounds a number up to the nearest integer?",
          "options": [
            "floor()",
            "ceil()",
            "round()",
            "trunc()"
          ],
          "answer": 1,
          "explain": "ceil() rounds upward; floor() rounds downward."
        },
        {
          "q": "What happens without a base case in recursion?",
          "options": [
            "The function returns 0",
            "The compiler optimizes it",
            "Infinite recursion leads to a stack overflow",
            "The program prints nothing"
          ],
          "answer": 2,
          "explain": "Each call adds a stack frame until memory is exhausted."
        },
        {
          "q": "Which declaration correctly defines an array of 5 integers?",
          "options": [
            "int a[5];",
            "int a(5);",
            "array int a[5];",
            "int[5] a;"
          ],
          "answer": 0,
          "explain": "The size goes in square brackets after the array name."
        },
        {
          "q": "What does this code print?\n\nint a[4] = {2, 4, 6};\ncout << a[2] + a[3] << endl;",
          "options": [
            "6",
            "10",
            "8",
            "Undefined behavior"
          ],
          "answer": 0,
          "explain": "a[2] is 6 and the missing initializer a[3] is zero-filled, so 6 + 0 = 6."
        }
      ],
      "labLessons": [
        {
          "kind": "Installation",
          "title": "Install Code::Blocks with a C++ Compiler",
          "mins": 15,
          "objective": "Install Code::Blocks with a C++ compiler — the bundled MinGW GCC on Windows, or the system compiler on macOS/Linux — and confirm g++ runs before opening the IDE.",
          "materials": [
            "Windows PC (install the codeblocks-…mingw-setup.exe bundle) or a Mac/Linux PC",
            "Code::Blocks installer from codeblocks.org/downloads",
            "Internet connection to download the installer",
            "Command Prompt (Windows) or Terminal (macOS/Linux)"
          ],
          "steps": [
            "Windows: open codeblocks.org/downloads and download the codeblocks-…mingw-setup.exe bundle — the installer whose file name includes mingw-setup, so the MinGW GCC compiler comes with it.",
            "Windows: run the installer, keep the default Code::Blocks and MinGW GCC components, accept the bundled MinGW as the default compiler, and complete a full install.",
            "Windows: open Command Prompt and run g++ --version; if g++ is not recognized, run \"C:\\Program Files\\CodeBlocks\\MinGW\\bin\\g++.exe\" --version and add that bin folder to PATH, then reopen Command Prompt and try again.",
            "Windows: open Code::Blocks, go to Settings → Compiler → Toolchain executables, and confirm the compiler points at the bundled MinGW in C:\\Program Files\\CodeBlocks\\MinGW.",
            "macOS: run xcode-select --install in Terminal to add Apple's compiler tools, then install Code::Blocks from codeblocks.org/downloads; Linux (Debian/Ubuntu): run sudo apt install codeblocks g++ in Terminal.",
            "Verify the compiler prints a version line — g++ --version (macOS: clang++ --version if you use Apple Clang) — then launch Code::Blocks and confirm it opens without a compiler error."
          ],
          "safety": "Download Code::Blocks only from codeblocks.org, never a random mirror. On Windows the mingw-setup bundle is the one that includes the compiler; on macOS/Linux install the system compiler first, then make sure Code::Blocks points to it in Settings → Compiler."
        },
        {
          "kind": "Installation",
          "title": "Create & Run a C++ Project in Code::Blocks",
          "mins": 10,
          "objective": "Create a C++ console project in Code::Blocks, build it, run it, and read the program output in the console.",
          "materials": [
            "A computer with Code::Blocks installed and a C++ compiler selected",
            "A folder for your projects, such as C:\\cpp-lab",
            "Code::Blocks with the Management pane visible (View → Management, F2)",
            "A short C++ program to test the build, such as a Hello, world! main.cpp"
          ],
          "steps": [
            "Open Code::Blocks and choose File → New → Project… (or click Create a new project on the Start here page).",
            "Select Console application from the project templates, click Go, choose C++ as the language in the wizard, and click Next.",
            "Enter a project title (for example HelloCB), choose a folder path such as C:\\cpp-lab\\HelloCB, click Next, and click Finish to let the wizard create main.cpp.",
            "In the Management pane (View → Management), expand Sources and double-click main.cpp; inside the template int main() write a statement such as std::cout << \"Hello, Code::Blocks!\" << std::endl; and save with Ctrl+S.",
            "Press F9 (Build) to compile the project; if the Build log shows errors, fix the reported line in main.cpp and press F9 again until it reports 0 error(s).",
            "Press F10 (Build and run) to compile and launch the program; read the output in the console window (or the Logs & others panel), then edit main.cpp, save, and press F10 again to re-run."
          ],
          "safety": "Keep Console application selected in the wizard — it is the simplest C++ project type. Save main.cpp before building; if F10 does not open the console, read the first error in the Build log and make sure the project is active in the Management pane."
        },
        {
          "kind": "Laboratory",
          "title": "C++ Console Program: Arrays & Functions",
          "mins": 25,
          "objective": "Write, build, and run a C++ program in Code::Blocks that stores values in an array and uses functions to compute results.",
          "materials": [
            "Code::Blocks with a working C++ compiler (bundled MinGW GCC on Windows)",
            "A Code::Blocks Console application project with a file named main.cpp",
            "The Build log and console window in Code::Blocks",
            "Paper or a notes app to record expected results"
          ],
          "steps": [
            "Create a new Console application project in Code::Blocks (File → New → Project → Console application → C++) named ArraysLab; the wizard creates main.cpp for you.",
            "Open main.cpp and add #include <iostream>, #include <cmath>, and the int main() function.",
            "Declare an array of five integers and print each element with a for loop.",
            "Write a function that returns the sum of an array's elements and call it from main().",
            "Add a second function that uses cmath (for example sqrt or pow) and print the result; save with Ctrl+S and press F9 (Build) to compile.",
            "Press F10 (Build and run) to show the output, compare every printed value with your hand calculations, fix any wrong index or value, then press F10 again to rebuild and re-run."
          ],
          "safety": "Keep array indexes inside bounds — accessing past the end of an array causes undefined behavior."
        },
        {
          "kind": "Laboratory",
          "title": "Recursion, cmath & 2D Arrays",
          "mins": 30,
          "objective": "Implement factorial and nSum recursively, test rounding functions with negative numbers, and traverse a 2D array with nested loops.",
          "materials": [
            "Code::Blocks with a working C++ compiler (bundled MinGW GCC on Windows)",
            "A Code::Blocks Console application project with a source file named recursion.cpp (or main.cpp)",
            "The Build log and console window in Code::Blocks",
            "Calculator or notes to check expected outputs"
          ],
          "steps": [
            "Create a new Console application project in Code::Blocks (File → New → Project → Console application → C++) named RecursionLab, open main.cpp, and add #include <iostream>, #include <cmath>, and int main().",
            "Write int factorial(int n) with base case if (n == 0) return 1; and recursive case return n * factorial(n - 1).",
            "Write int nSum(int n) with base case if (n == 1) return 1; and recursive case return n + nSum(n - 1).",
            "In main(), print factorial(5) and nSum(4); the expected output is 120 and 10.",
            "Declare int a[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};, print a[1][2] and a[2][0], and use nested loops to print every element row by row.",
            "Save with Ctrl+S, press F9 (Build) then F10 (Build and run) to verify the output; also print floor(-2.7) and trunc(-2.7) and confirm they are -3 and -2."
          ],
          "safety": "Always include a base case that the recursive call actually reaches; a missing base case causes infinite recursion and a stack overflow."
        },
        {
          "kind": "Templates",
          "title": "C++ Code Templates",
          "mins": 5,
          "objective": "Copy-paste ready starters — from Hello, World! up to loops — for your labs and the Programming playground.",
          "materials": [
            "Code editor or IDE",
            "Programming playground on this site"
          ],
          "steps": [],
          "safety": "Tip: paste a template into Code::Blocks or the Programming playground, tweak it, and run it to see the result.",
          "templates": [
            {
              "title": "Hello, World!",
              "caption": "Print a greeting",
              "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, World!\" << endl;\n    return 0;\n}"
            },
            {
              "title": "Variables & Output",
              "caption": "Store values and print them",
              "code": "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name = \"Jiro\";\n    int age = 20;\n    double height = 1.75;\n\n    cout << \"Name: \" << name << endl;\n    cout << \"Age: \" << age << endl;\n    cout << \"Height: \" << height << endl;\n    return 0;\n}"
            },
            {
              "title": "Read Input",
              "caption": "Ask for a name and greet the user",
              "code": "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    cout << \"Enter your name: \";\n    getline(cin, name);\n    cout << \"Hello, \" << name << \"!\" << endl;\n    return 0;\n}"
            },
            {
              "title": "If / Else",
              "caption": "Check whether a number is positive, negative, or zero",
              "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int number;\n    cout << \"Enter a number: \";\n    cin >> number;\n\n    if (number > 0) {\n        cout << number << \" is positive.\" << endl;\n    } else if (number < 0) {\n        cout << number << \" is negative.\" << endl;\n    } else {\n        cout << \"The number is zero.\" << endl;\n    }\n    return 0;\n}"
            },
            {
              "title": "For Loop",
              "caption": "Count from 1 to 5",
              "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << \"Count: \" << i << endl;\n    }\n    return 0;\n}"
            },
            {
              "title": "While Loop",
              "caption": "Count down from 5 to 1",
              "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int count = 5;\n\n    while (count >= 1) {\n        cout << \"Countdown: \" << count << endl;\n        count--;\n    }\n\n    cout << \"Liftoff!\" << endl;\n    return 0;\n}"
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
