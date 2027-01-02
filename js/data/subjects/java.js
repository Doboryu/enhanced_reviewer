/* ============================================================
   SUBJECT — Object-Oriented Programming (Java)
   Prelim populated from source material; other terms are null (blank).
   Includes labLessons (installation, laboratory, and templates).
   ============================================================ */

export const java = {
  "id": "java",
  "name": "Object-Oriented Programming",
  "track": "Java",
  "code": "OOP",
  "desc": "Learn object-oriented programming with Java — from OOP principles to control flow, arrays, strings, and wrapper classes.",
  "format": "LEC + LAB",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Basics of Java & OOP",
          "mins": 12,
          "objectives": [
            "By the end of this lesson you can explain how a class relates to an object and name the four pillars of OOP.",
            "By the end of this lesson you can describe how Java source code becomes bytecode and runs on the JVM.",
            "By the end of this lesson you can distinguish primitive types from reference types and use Java operators, including the ternary operator."
          ],
          "topics": [
            {
              "title": "Classes, Objects & the Four Pillars",
              "body": [
                "OOP models real-world things as objects bundling attributes (data) and methods (behavior). A class is a blueprint describing them; an object is an instance created with new. Car is a class, while Car myCar = new Car() creates one specific car object.",
                "The four pillars: encapsulation hides internal data with private and exposes controlled access through getters and setters; inheritance reuses and extends a class with extends; polymorphism gives one interface many forms (overriding at runtime, overloading at compile time); abstraction exposes only essential features via abstract classes and interfaces."
              ],
              "code": {
                "caption": "Try it — your first Java class",
                "code": "class Car {\n    String brand;\n    void startEngine() {\n        System.out.println(brand + \" engine started!\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Car myCar = new Car();    // object (instance of Car)\n        myCar.brand = \"Toyota\";  // set an attribute\n        myCar.startEngine();      // call a method -> Toyota engine started!\n    }\n}"
              },
              "visual": {
                "type": "cards",
                "title": "The four pillars of OOP",
                "hint": "Click a card to flip it and check the definition.",
                "cards": [
                  {
                    "front": "Encapsulation",
                    "back": "Hides internal data with private and exposes controlled access through getters and setters."
                  },
                  {
                    "front": "Inheritance",
                    "back": "Reuses and extends an existing class with extends."
                  },
                  {
                    "front": "Polymorphism",
                    "back": "One interface, many forms: overriding at runtime, overloading at compile time."
                  },
                  {
                    "front": "Abstraction",
                    "back": "Exposes only essential features, for example through abstract classes and interfaces."
                  }
                ]
              }
            },
            {
              "title": "How Java Runs: Write Once, Run Anywhere",
              "body": [
                "Java, developed by Sun Microsystems (now Oracle), is a high-level, object-oriented, strongly typed language built for platform independence. Its \"Write Once, Run Anywhere\" model has two steps: a .java source file is compiled by javac into bytecode in a .class file, and the JVM then executes that bytecode.",
                "Bytecode is portable; the JVM is the platform-specific part that runs it on the underlying machine."
              ],
              "visual": {
                "type": "flow",
                "title": "From source code to running program",
                "hint": "Click each phase to see what happens.",
                "steps": [
                  {
                    "label": "Write source",
                    "meta": ".java",
                    "detail": "You write Java source code in a file such as Main.java."
                  },
                  {
                    "label": "Compile",
                    "meta": "javac",
                    "detail": "javac translates the source code into bytecode stored in a .class file."
                  },
                  {
                    "label": "Bytecode",
                    "meta": ".class",
                    "detail": "The bytecode is portable and can run on any JVM."
                  },
                  {
                    "label": "Execute",
                    "meta": "JVM",
                    "detail": "The Java Virtual Machine runs the bytecode on the underlying machine; the JVM is the platform-specific part."
                  }
                ]
              }
            },
            {
              "title": "Primitive vs Reference Types",
              "body": [
                "Java has eight primitive types: byte, short, int, long, float, double, char, and boolean. Everything else — classes (including String), arrays, interfaces, and enums — is a reference type, meaning the variable refers to an object rather than holding the value directly.",
                "A common exam trap is treating String as a primitive; it is a class, so String variables are references to objects."
              ],
              "visual": {
                "type": "sort",
                "title": "Primitive or reference?",
                "prompt": "Sort each type into the right bucket.",
                "categories": [
                  "Primitive",
                  "Reference"
                ],
                "items": [
                  {
                    "text": "int",
                    "category": 0,
                    "explain": "One of the eight primitive types."
                  },
                  {
                    "text": "double",
                    "category": 0,
                    "explain": "Primitive type for decimal numbers."
                  },
                  {
                    "text": "boolean",
                    "category": 0,
                    "explain": "Primitive type holding true or false."
                  },
                  {
                    "text": "String",
                    "category": 1,
                    "explain": "String is a class, not a primitive — a common exam trap."
                  },
                  {
                    "text": "int[] scores",
                    "category": 1,
                    "explain": "Arrays are reference types."
                  },
                  {
                    "text": "Car myCar",
                    "category": 1,
                    "explain": "Objects created from a class are reference types."
                  }
                ]
              }
            },
            {
              "title": "Operators & the Ternary Operator",
              "body": [
                "Operators let you compute and compare values. Arithmetic operators (+, -, *, /, %) calculate results; assignment operators (=, +=, -=) store or update values; relational operators (==, !=, <, >, <=, >=) compare two values; and logical operators (&&, ||, !) combine or invert boolean conditions.",
                "The ternary operator (condition ? valueIfTrue : valueIfFalse) is a compact alternative to a simple if-else that picks one of two values."
              ],
              "visual": {
                "type": "compare",
                "title": "Operator families",
                "hint": "Click a side to focus on it.",
                "left": {
                  "title": "Arithmetic & assignment",
                  "tagline": "compute and store values",
                  "points": [
                    "+ - * / % return a numeric result",
                    "= assigns a value to a variable",
                    "+= and -= update a variable in place",
                    "Ternary ? : picks one of two values from a condition"
                  ]
                },
                "right": {
                  "title": "Relational & logical",
                  "tagline": "compare and combine conditions",
                  "points": [
                    "== and != test equality and inequality",
                    "< > <= >= compare ordering",
                    "&& is true only when both sides are true",
                    "|| needs one true side; ! negates a boolean"
                  ]
                },
                "note": "Example: int max = a > b ? a : b; stores the larger of a and b."
              }
            }
          ],
          "keyPoints": [
            "OOP models real-world things as objects that combine data (attributes) and behavior (methods).",
            "A class is a blueprint; an object is an instance of that class created with new.",
            "The four pillars of OOP are encapsulation, inheritance, polymorphism, and abstraction.",
            "javac compiles .java source into platform-independent .class bytecode, which the JVM executes.",
            "Java has eight primitive types; String, arrays, and classes are reference types."
          ],
          "check": {
            "question": "What does javac produce when it compiles a .java file?",
            "options": [
              "Machine code for the computer's processor",
              "Bytecode (.class) that runs on any JVM",
              "A JAR archive ready to distribute",
              "A plain-text summary of the class"
            ],
            "answer": 1,
            "explain": "javac translates source code into bytecode stored in .class files; the JVM executes that bytecode on each platform."
          }
        },
        {
          "title": "Conditionals & Loops",
          "mins": 12,
          "objectives": [
            "By the end of this lesson you can choose between if, if-else, else-if, and switch for a decision.",
            "By the end of this lesson you can trace for, enhanced for-each, while, and do-while loops and predict their output.",
            "By the end of this lesson you can use break and continue to control when a loop exits or skips an iteration."
          ],
          "topics": [
            {
              "title": "Conditionals: if, else-if & switch",
              "body": [
                "Conditional statements choose which code runs. if executes a block when a boolean condition is true; if-else adds an alternative path; and else-if chains several checks in order.",
                "switch compares one value (int, byte, short, char, String, or enum) against case labels. End each case with break to avoid fall-through, and use default for values that match no case."
              ],
              "visual": {
                "type": "flow",
                "title": "How an if-else decides",
                "hint": "Click a step to follow the decision.",
                "steps": [
                  {
                    "label": "Evaluate condition",
                    "meta": "test",
                    "detail": "Java checks whether the boolean condition is true."
                  },
                  {
                    "label": "Run if block",
                    "meta": "true",
                    "detail": "When the condition is true, the if block runs and the else block is skipped."
                  },
                  {
                    "label": "Run else block",
                    "meta": "false",
                    "detail": "When the condition is false, the else block runs instead."
                  },
                  {
                    "label": "Continue",
                    "meta": "next",
                    "detail": "Execution resumes after the statement. In an else-if chain, checks run top to bottom and stop at the first true one."
                  }
                ]
              }
            },
            {
              "title": "Loops: for, for-each, while & do-while",
              "body": [
                "Loops repeat code until a condition stops them. A for loop suits a known number of repetitions: for (int i = 0; i < 5; i++) initializes a counter, tests it, and updates it after each pass. The enhanced for-each loop (for (int score : scores)) visits every element of an array or collection.",
                "A while loop checks its condition before each iteration and may run zero times; a do-while loop runs the body first and checks afterward, so it always executes at least once."
              ],
              "visual": {
                "type": "compare",
                "title": "while vs do-while",
                "hint": "Click a side to focus on it.",
                "left": {
                  "title": "while",
                  "tagline": "check first, then run",
                  "points": [
                    "Condition is tested before every iteration",
                    "Body may run zero times",
                    "Use when only a condition matters"
                  ]
                },
                "right": {
                  "title": "do-while",
                  "tagline": "run once, then check",
                  "points": [
                    "Body runs before the condition is tested",
                    "Body always runs at least once",
                    "Use for menus or prompts that must appear"
                  ]
                },
                "note": "Example: do { n++; } while (n < 0); leaves n at 1 because the body runs before the test."
              }
            },
            {
              "title": "break, continue & Tracing Loops",
              "body": [
                "break exits the nearest loop or switch immediately; continue skips the remaining statements in the current iteration and moves on to the next test or update.",
                "Inside for (int i = 1; i <= 5; i++), the statement if (i == 3) continue; skips printing 3 but keeps looping through 4 and 5. Tracing each pass shows exactly which values are printed or skipped."
              ],
              "code": {
                "caption": "Try it — loops, continue, and do-while",
                "code": "public class Main {\n    public static void main(String[] args) {\n        // continue skips 3\n        for (int i = 1; i <= 5; i++) {\n            if (i == 3) continue;\n            System.out.print(i + \" \");            // 1 2 4 5\n        }\n        System.out.println();\n\n        // do-while runs its body before checking\n        int n = 0;\n        do {\n            n++;\n        } while (n < 0);\n        System.out.println(\"n = \" + n);           // n = 1\n\n        // enhanced for-each walks every element\n        int[] scores = {90, 85, 78};\n        int total = 0;\n        for (int s : scores) {\n            total += s;\n        }\n        System.out.println(\"total = \" + total);     // total = 253\n    }\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Tracing continue inside a for loop",
                "hint": "Step through each pass with Next.",
                "caption": "for (int i = 1; i <= 5; i++) { if (i == 3) continue; System.out.print(i + \" \"); }",
                "columns": [
                  "i",
                  "output"
                ],
                "rows": [
                  {
                    "line": "int i = 1;  // start first iteration",
                    "values": {
                      "i": "1",
                      "output": "(empty)"
                    },
                    "note": "The counter starts at 1."
                  },
                  {
                    "line": "i <= 5? yes → i == 3? no → print i",
                    "values": {
                      "i": "1",
                      "output": "1 "
                    },
                    "note": "1 is not 3, so 1 is printed."
                  },
                  {
                    "line": "i++ → i = 2; i == 3? no → print i",
                    "values": {
                      "i": "2",
                      "output": "1 2 "
                    },
                    "note": "2 is printed as well."
                  },
                  {
                    "line": "i++ → i = 3; i == 3? yes → continue",
                    "values": {
                      "i": "3",
                      "output": "1 2 "
                    },
                    "note": "continue skips the print, so 3 never appears."
                  },
                  {
                    "line": "i++ → i = 4, 5 print; then i = 6 ends the loop",
                    "values": {
                      "i": "6",
                      "output": "1 2 4 5 "
                    },
                    "note": "4 and 5 print; when i becomes 6, i <= 5 is false and the loop stops."
                  }
                ]
              }
            },
            {
              "title": "Choosing the Right Tool",
              "body": [
                "Choosing the right tool keeps code readable: use if/else for ranges and combined conditions, switch for a fixed set of discrete values, for or for-each when the elements are known, while when only a condition matters, and do-while for menus or prompts that must appear at least once.",
                "Matching the control structure to the problem prevents off-by-one and fall-through bugs."
              ],
              "visual": {
                "type": "cards",
                "title": "Which control structure fits?",
                "hint": "Flip each card to see the best fit.",
                "cards": [
                  {
                    "front": "Range check such as score >= 75",
                    "back": "if / else-if"
                  },
                  {
                    "front": "Fixed set of discrete values, like a menu number or String",
                    "back": "switch (with break and default)"
                  },
                  {
                    "front": "Known number of repeats or every element in an array",
                    "back": "for or enhanced for-each"
                  },
                  {
                    "front": "Repeat only while a condition holds — maybe zero times",
                    "back": "while"
                  },
                  {
                    "front": "A prompt that must appear at least once",
                    "back": "do-while"
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "if, if-else, and else-if handle boolean conditions; switch compares one value against several case labels.",
            "End switch cases with break (and include default) to prevent fall-through and handle unmatched values.",
            "for suits counted repetition, for-each visits each array or collection element, while checks first, and do-while runs at least once.",
            "break exits a loop immediately; continue skips the rest of the current iteration and moves to the next."
          ],
          "check": {
            "question": "What does this loop print? for (int i = 0; i < 3; i++) { if (i == 1) break; System.out.print(i); }",
            "options": [
              "0",
              "01",
              "012",
              "1"
            ],
            "answer": 0,
            "explain": "When i = 0 the loop prints 0. When i becomes 1, break exits the loop immediately, so nothing else is printed."
          }
        },
        {
          "title": "Arrays, Strings & StringBuffer",
          "mins": 14,
          "objectives": [
            "By the end of this lesson you can declare, index, and traverse one-dimensional and two-dimensional arrays.",
            "By the end of this lesson you can apply common String methods and explain what immutability means.",
            "By the end of this lesson you can use StringBuffer, wrapper classes (including parseInt and autoboxing), and Scanner for keyboard input."
          ],
          "topics": [
            {
              "title": "Arrays: One-Dimensional & Two-Dimensional",
              "body": [
                "An array stores a fixed-size collection of elements of the same type, accessed by an index that starts at 0. Its size is the field length (scores.length, with no parentheses), so the last valid index is length - 1; going outside that range throws ArrayIndexOutOfBoundsException.",
                "Two-dimensional arrays are arrays of arrays arranged as rows and columns, so grid[row][col] selects the element at that row and column."
              ],
              "code": {
                "caption": "Try it — 1D and 2D arrays",
                "code": "public class Main {\n    public static void main(String[] args) {\n        int[] scores = {90, 85, 78};\n        System.out.println(\"Length: \" + scores.length); // 3\n        System.out.println(\"Last: \" + scores[scores.length - 1]); // 78\n\n        int[][] grid = {{1, 2, 3}, {4, 5, 6}};\n        System.out.println(\"grid[1][2] = \" + grid[1][2]); // 6\n    }\n}"
              },
              "visual": {
                "type": "trace",
                "title": "Tracing array indices",
                "hint": "Step through each expression with Next.",
                "caption": "Trace array access on int[] scores = {90, 85, 78};",
                "columns": [
                  "expression",
                  "result"
                ],
                "rows": [
                  {
                    "line": "int[] scores = {90, 85, 78};",
                    "values": {
                      "expression": "scores",
                      "result": "[90, 85, 78], length 3"
                    },
                    "note": "Three elements, so valid indices are 0, 1, and 2."
                  },
                  {
                    "line": "scores[0]",
                    "values": {
                      "expression": "scores[0]",
                      "result": "90"
                    },
                    "note": "Indexing starts at 0."
                  },
                  {
                    "line": "scores[2]",
                    "values": {
                      "expression": "scores[2]",
                      "result": "78"
                    },
                    "note": "length - 1 (2) is the last valid index."
                  },
                  {
                    "line": "scores[3]",
                    "values": {
                      "expression": "scores[3]",
                      "result": "ArrayIndexOutOfBoundsException"
                    },
                    "note": "Index 3 is outside 0..2, so Java throws an exception."
                  }
                ]
              }
            },
            {
              "title": "Strings & Immutability",
              "body": [
                "A String is an immutable sequence of characters: once created, its value cannot change. Useful methods include length(), charAt(index), toUpperCase(), toLowerCase(), concat(), equals(), indexOf(), and substring(start, end), where start is inclusive and end is exclusive; substring(start) runs to the end.",
                "Because Strings are immutable, methods like concat() and toUpperCase() return a new String, and equals() should compare text content (== compares references)."
              ],
              "code": {
                "caption": "Try it — String methods return new Strings",
                "code": "public class Main {\n    public static void main(String[] args) {\n        String name = \"Java Programming\";\n        System.out.println(name.length());        // 16\n        System.out.println(name.toUpperCase());   // JAVA PROGRAMMING\n        System.out.println(name.substring(5));    // Programming\n        String upper = name.toUpperCase();        // original name is unchanged\n        System.out.println(name);                 // Java Programming\n        System.out.println(upper.equals(\"JAVA PROGRAMMING\")); // true\n    }\n}"
              },
              "visual": {
                "type": "compare",
                "title": "String vs StringBuffer",
                "hint": "Click a side to focus on it.",
                "left": {
                  "title": "String",
                  "tagline": "immutable text",
                  "points": [
                    "Value cannot change after creation",
                    "concat(), toUpperCase(), substring() return new Strings",
                    "Compare content with equals(); == compares references"
                  ]
                },
                "right": {
                  "title": "StringBuffer",
                  "tagline": "mutable text",
                  "points": [
                    "append(), insert(), replace(), delete(), reverse() modify the same object",
                    "Calls return the buffer so they can be chained",
                    "StringBuilder does the same without synchronization and is faster single-threaded"
                  ]
                },
                "note": "Remember: s.concat(\" World\") without reassignment leaves s unchanged."
              }
            },
            {
              "title": "StringBuffer & Wrapper Classes",
              "body": [
                "StringBuffer creates mutable strings changed in place. Its methods include append(), insert(), replace(), delete(), and reverse(); calls modify the same object and return the buffer for chaining. (StringBuilder does the same without synchronization and is faster single-threaded.)",
                "Wrapper classes — Integer, Double, Boolean, Character — wrap primitives as objects. Integer.parseInt(\"42\") turns text into an int, Double.parseDouble(\"3.14\") into a double, and Character.isDigit('7') tests a digit; parseInt throws NumberFormatException on invalid text. Autoboxing converts a primitive to its wrapper; unboxing reverses it."
              ],
              "code": {
                "caption": "Try it — StringBuffer, parseInt, and autoboxing",
                "code": "public class Main {\n    public static void main(String[] args) {\n        StringBuffer sb = new StringBuffer(\"Hello\");\n        sb.append(\" World\");\n        System.out.println(sb);              // Hello World\n        System.out.println(sb.reverse());    // dlroW olleH\n\n        int num = Integer.parseInt(\"42\");    // text -> primitive int\n        System.out.println(num + 1);         // 43\n\n        Integer boxed = 10;                  // autoboxing: int -> Integer\n        int unboxed = boxed;                 // unboxing: Integer -> int\n        System.out.println(boxed + unboxed); // 20\n    }\n}"
              },
              "visual": {
                "type": "sort",
                "title": "Autoboxing or unboxing?",
                "prompt": "Sort each conversion into the right bucket.",
                "categories": [
                  "Autoboxing (primitive → wrapper)",
                  "Unboxing (wrapper → primitive)"
                ],
                "items": [
                  {
                    "text": "int → Integer",
                    "category": 0,
                    "explain": "A primitive int is automatically boxed into an Integer object."
                  },
                  {
                    "text": "double → Double",
                    "category": 0,
                    "explain": "Autoboxing wraps a primitive double in a Double."
                  },
                  {
                    "text": "char → Character",
                    "category": 0,
                    "explain": "A primitive char placed in a Character is autoboxed."
                  },
                  {
                    "text": "Integer → int",
                    "category": 1,
                    "explain": "Unboxing extracts the primitive value from the wrapper."
                  },
                  {
                    "text": "Boolean → boolean",
                    "category": 1,
                    "explain": "Unboxing converts the Boolean object back to a primitive boolean."
                  },
                  {
                    "text": "Double → double",
                    "category": 1,
                    "explain": "Unboxing pulls the double value out of the Double object."
                  }
                ]
              }
            },
            {
              "title": "Scanner & Keyboard Input",
              "body": [
                "The Scanner class reads user input from the keyboard. Import it with import java.util.Scanner; then create Scanner sc = new Scanner(System.in); and read values with nextInt(), nextDouble(), next(), or nextLine().",
                "Remember that nextInt() leaves the end-of-line character in the buffer, so calling an extra sc.nextLine() before reading a full line avoids unexpected empty input. Close the scanner with sc.close() when you are done."
              ],
              "code": {
                "caption": "Try it — reading a full line after nextInt()",
                "code": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        System.out.print(\"Enter your age: \");\n        int age = sc.nextInt();\n        sc.nextLine();               // consume the leftover newline\n        System.out.print(\"Enter your name: \");\n        String user = sc.nextLine(); // read the whole line\n        System.out.println(\"Hello, \" + user + \" (\" + age + \")!\");\n        sc.close();\n    }\n}"
              },
              "visual": {
                "type": "order",
                "title": "Read a full line after nextInt()",
                "hint": "Click the steps in the correct order.",
                "prompt": "Put the steps in order.",
                "steps": [
                  "import java.util.Scanner;",
                  "Scanner sc = new Scanner(System.in);",
                  "int age = sc.nextInt();",
                  "sc.nextLine(); // consume the leftover newline",
                  "String user = sc.nextLine(); // read the full line"
                ]
              }
            }
          ],
          "keyPoints": [
            "Array indices run from 0 to length - 1, and length is a field, not a method.",
            "A 2D array is an array of arrays; grid[row][col] selects one element.",
            "Strings are immutable — methods like concat(), toUpperCase(), and substring() return new Strings, so use equals() to compare content.",
            "StringBuffer is mutable and provides append(), insert(), replace(), delete(), and reverse().",
            "Wrapper classes turn primitives into objects and offer helpers like Integer.parseInt(); autoboxing and unboxing convert automatically."
          ],
          "check": {
            "question": "Which statement about StringBuffer is true?",
            "options": [
              "Every append() call creates a new StringBuffer object.",
              "It is mutable, so append() changes the contents of the same object.",
              "Its length is fixed at creation and cannot grow.",
              "Its characters cannot be reversed once appended."
            ],
            "answer": 1,
            "explain": "StringBuffer is mutable: append(), insert(), replace(), delete(), and reverse() modify the same object (and return it for chaining), unlike immutable String."
          }
        }
      ],
      "flashcards": [
        {
          "front": "What is the difference between a class and an object?",
          "back": "A class is a blueprint; an object is an instance of that class created with new.",
          "hint": "Think of a house plan versus the house actually built from it."
        },
        {
          "front": "Name the four pillars of OOP.",
          "back": "Encapsulation, inheritance, polymorphism, and abstraction.",
          "hint": "Mnemonic: hide, reuse, many forms, simplify."
        },
        {
          "front": "What are the phases of running a Java program?",
          "back": "Write source (.java) → compile with javac to bytecode (.class) → execute on the JVM.",
          "hint": "Follow the file extensions: .java → .class → running program."
        },
        {
          "front": "Why is a String called immutable, and which class gives you mutable text?",
          "back": "A String's value cannot change after creation — methods like concat() return a new String. Use StringBuffer (or StringBuilder) for mutable text.",
          "hint": "Ask what happens to the original object when a String method seems to modify it."
        },
        {
          "front": "What does a do-while loop guarantee that a while loop does not?",
          "back": "The body runs at least once, because the condition is checked after the first pass.",
          "hint": "Look at where the condition sits in the loop syntax."
        },
        {
          "front": "What are autoboxing and unboxing?",
          "back": "Autoboxing automatically converts a primitive to its wrapper class (int → Integer); unboxing converts a wrapper back to a primitive.",
          "hint": "Picture a wrapper class as a box around a primitive value."
        },
        {
          "front": "Why use .equals() instead of == to compare Java Strings?",
          "back": "equals() compares the actual character content of two Strings, whereas == checks whether two references point to the exact same object in memory.",
          "hint": "Remember that String is a reference type, not a primitive."
        },
        {
          "front": "Why call an extra sc.nextLine() after sc.nextInt() in Scanner?",
          "back": "nextInt() reads only the number and leaves the trailing newline in the buffer; an extra nextLine() consumes that leftover newline so the next full-line read is not empty.",
          "hint": "Think about what key you press right after typing a number."
        },
        {
          "front": "How do break and continue differ inside a loop?",
          "back": "break exits the loop immediately; continue skips the rest of the current iteration and moves on to the next one.",
          "hint": "One leaves the loop completely, the other only skips one pass."
        }
      ],
      "quiz": [
        {
          "q": "Which of these is NOT a primitive data type in Java?",
          "options": [
            "int",
            "double",
            "String",
            "boolean"
          ],
          "answer": 2,
          "explain": "String is a class (a reference type), not one of Java's eight primitives: byte, short, int, long, float, double, char, boolean."
        },
        {
          "q": "Which loop always executes its body at least once?",
          "options": [
            "for",
            "while",
            "do-while",
            "for-each"
          ],
          "answer": 2,
          "explain": "A do-while loop checks its condition after running the body, so the body always runs at least once."
        },
        {
          "q": "What does this code print? String s = \"Hello\"; s.concat(\" World\"); System.out.println(s);",
          "options": [
            "Hello World",
            "Hello",
            "World",
            "HelloHello"
          ],
          "answer": 1,
          "explain": "String is immutable: concat() returns a new String, but the result is not assigned back to s, so s still prints Hello. Writing s = s.concat(\" World\"); would print Hello World."
        },
        {
          "q": "Which wrapper method parses text into a primitive int?",
          "options": [
            "Integer.parseInt(\"42\")",
            "Integer.toString(42)",
            "String.valueOf(42)",
            "Double.toInt(\"42\")"
          ],
          "answer": 0,
          "explain": "Integer.parseInt(\"42\") converts a numeric String into a primitive int. toString and valueOf go the other way (number to text), and Double has no toInt() method."
        },
        {
          "q": "What does this code print? int[] nums = {4, 7, 2}; int sum = 0; for (int n : nums) { sum += n; } System.out.println(sum);",
          "options": [
            "4",
            "13",
            "18",
            "742"
          ],
          "answer": 1,
          "explain": "The enhanced for loop adds each element to sum: 4 + 7 + 2 = 13, which is then printed."
        },
        {
          "q": "How should you check whether two Java String variables a and b contain the same text?",
          "options": [
            "a == b",
            "a.equals(b)",
            "a.compare(b)",
            "String.same(a, b)"
          ],
          "answer": 1,
          "explain": "a.equals(b) compares the character contents of the two Strings. Using == compares object references, which can be false even for identical text."
        },
        {
          "q": "How do you get the number of elements in an int[] array named scores?",
          "options": [
            "scores.length()",
            "scores.size()",
            "scores.length",
            "len(scores)"
          ],
          "answer": 2,
          "explain": "For Java arrays, length is a field (scores.length, with no parentheses). Strings use length(), and collections use size()."
        },
        {
          "q": "Why might sc.nextLine() return an empty String right after sc.nextInt()?",
          "options": [
            "Scanner can only read one value per program",
            "nextInt() leaves the Enter newline in the input buffer, which nextLine() immediately reads",
            "nextLine() only reads numbers",
            "Java clears the String when the Scanner is open"
          ],
          "answer": 1,
          "explain": "nextInt() stops before the newline character; calling an extra sc.nextLine() clears that leftover newline before reading the user's text line."
        }
      ],
      "labLessons": [
        {
          "kind": "Installation",
          "title": "Install the JDK & Apache NetBeans IDE",
          "mins": 20,
          "objective": "Install an LTS JDK (JDK 21 from Adoptium Temurin or Oracle) and Apache NetBeans IDE, select the JDK in the NetBeans installer, verify java -version and javac -version from a new terminal, and launch NetBeans.",
          "materials": [
            "A Windows, macOS, or Linux computer (64-bit) with internet access",
            "An LTS JDK download such as JDK 21 from Eclipse Temurin (adoptium.net) or Oracle (oracle.com/java/technologies/downloads)",
            "Apache NetBeans IDE installer from netbeans.apache.org/download (latest release, version 21 or newer)",
            "A terminal, Command Prompt, or PowerShell window"
          ],
          "steps": [
            "Download an LTS JDK installer — for example JDK 21 from Eclipse Temurin at adoptium.net or from Oracle at oracle.com/java/technologies/downloads — choosing the package for your OS (Windows .msi/.exe, macOS .dmg/.pkg, or Linux .tar.gz/.deb).",
            "Install the JDK with the default options; note the install folder (for example C:\\Program Files\\Java\\jdk-21 on Windows, or /Library/Java/JavaVirtualMachines/ on macOS).",
            "Open a NEW terminal and verify the runtime with java -version and the compiler with javac -version — both should report the same version, for example 21.x; if a command is not found, add the JDK's bin folder to PATH.",
            "Download Apache NetBeans from netbeans.apache.org/download and run the installer for your OS (on Windows run the .exe installer; on macOS drag NetBeans to Applications; on Linux run the .sh installer or use your distro package).",
            "In the NetBeans installer, ensure a JDK is selected: on Windows the installer shows the detected JDK and lets you browse to the JDK 21 folder you noted; accept the license agreement and finish the installation.",
            "Launch Apache NetBeans from the Start menu, Applications folder, or desktop shortcut and confirm the IDE opens without a missing-JDK error; if it complains, point it to your JDK folder via Tools → Java Platform Manager."
          ],
          "safety": "Tip: Install the JDK before NetBeans so the installer can detect it, and open a fresh terminal after changing PATH. If java works but javac is missing, you installed a JRE instead of a full JDK — install the JDK."
        },
        {
          "kind": "Installation",
          "title": "Create & Run a Java Project in NetBeans",
          "mins": 15,
          "objective": "Create a new Java Application project in Apache NetBeans (Java with Ant or Maven), name it and set its location, generate or rename the Main class, and run it with Run Project (F6) to see Hello, Java! in the Output window.",
          "materials": [
            "Apache NetBeans IDE 17 or newer with a configured JDK",
            "A working JDK (java -version and javac -version succeed)",
            "A writable folder such as java-practice for your projects"
          ],
          "steps": [
            "Open Apache NetBeans and choose File → New Project (Ctrl+Shift+N on Windows/Linux, Cmd+Shift+N on macOS).",
            "Select Java with Ant → Java Application (or Java with Maven → Java Application) and click Next.",
            "Enter a project name such as HelloJava, choose or type a Project Location (for example your java-practice folder), keep Create Main Class ticked, and click Finish.",
            "In the Projects window, expand the project and double-click the generated Main class (for example HelloJava.java or Main.java) to open it in the editor; you can keep its name or rename it as long as the file name matches the public class name.",
            "In main, make sure public static void main(String[] args) is present and type System.out.println(\"Hello, Java!\"); then press F6 (or click Run Project) to compile and run.",
            "Read Hello, Java! in the Output window at the bottom of the IDE; edit the message, save with Ctrl+S (Cmd+S on macOS), and press F6 again to confirm the new output."
          ],
          "safety": "Tip: Save the file before running (Ctrl+S / Cmd+S). If you rename a public class, its file name must match (Main → Main.java). Choose Run → Clean and Build Project if the output looks stale."
        },
        {
          "kind": "Laboratory",
          "title": "Build & Run a Java Class with Encapsulation",
          "mins": 30,
          "objective": "Write, compile, and run in Apache NetBeans a small Java program that models a Student class with private fields, validated setters, and getter/display methods.",
          "materials": [
            "Apache NetBeans IDE 17 or newer with a working JDK configured",
            "JDK 21 or newer with javac and java available on your PATH",
            "A NetBeans Java Application project such as EncapsulationLab (or your java-practice folder)",
            "Optional: terminal, Command Prompt, or PowerShell for javac/java checks"
          ],
          "steps": [
            "In Apache NetBeans choose File → New Project → Java with Ant → Java Application (or Java with Maven), name it EncapsulationLab, and finish the wizard.",
            "Add a Student class (right-click the project's source package → New → Java Class) in Student.java with private fields: String name and int age.",
            "Add public getters and setters (getName, setName, getAge, setAge). In setAge(int age), accept only ages from 1 to 120; otherwise print an error message and keep the old value.",
            "Add a displayInfo() method that prints the name and age, then in the project's Main class (with public static void main(String[] args)) create a Student with new Student(), call the setters (including one invalid age to test validation), and call displayInfo().",
            "Press F6 (or click Run Project) in NetBeans, fix any errors shown in the Output window, and note that building the project produces Student.class and Main.class.",
            "Confirm in the Output window that the invalid age was rejected and the object's data stayed intact, and note in two or three sentences how private fields and setters protect the data."
          ],
          "safety": "Java is case-sensitive, and a public class must live in a file with exactly the same name (Student → Student.java). In NetBeans, F6 (Run Project) starts the class that contains main — run Main, not Student — and Run → Clean and Build Project recompiles everything if output looks stale."
        },
        {
          "kind": "Laboratory",
          "title": "Strings, StringBuffer, Wrapper Classes & Arrays Lab",
          "mins": 30,
          "objective": "Write and run a Java program in Apache NetBeans that compares immutable String operations with mutable StringBuffer, parses numbers with Integer.parseInt, and sums an int array with a for-each loop.",
          "materials": [
            "Apache NetBeans IDE 17 or newer with a working JDK configured",
            "JDK 21 or newer with javac and java on your PATH",
            "A NetBeans Java Application project such as StringLab (or a new project if you did not keep the previous one)",
            "Optional: terminal or command prompt for javac/java checks"
          ],
          "steps": [
            "In your NetBeans project create StringLab.java with a public class StringLab and a main method (right-click the source package → New → Java Class, or rename the generated Main class and file to StringLab), then declare String s = \"Java\"; and print s.length() and s.toUpperCase().",
            "Call s.concat(\" Rocks\"); without assigning the result and print s — confirm it is still Java; then assign s = s.concat(\" Rocks\"); and print s again to see the new String.",
            "Create a StringBuffer sb = new StringBuffer(\"Java\"); append \" OOP\", print it, then call sb.reverse() and print the reversed text — note that the same sb object changed.",
            "Read a numeric String like \"42\" with Integer.parseInt, add 1, and print the result; then sum int[] scores = {90, 85, 78} with an enhanced for-each loop and print the total (253).",
            "Press F6 (Run Project) in NetBeans, fix any errors shown in the Output window, and compare the printed output with your predictions.",
            "Write two or three sentences explaining why s stayed unchanged when s.concat(\" Rocks\") was not reassigned, while sb changed after append() and reverse()."
          ],
          "safety": "Tip: equals() compares String content while == compares references. Save (Ctrl+S / Cmd+S) and press F6 to run the project after every edit; use Run → Clean and Build Project if the output looks stale."
        },
        {
          "kind": "Templates",
          "title": "Java Code Templates",
          "mins": 5,
          "objective": "Copy-paste ready starters — from Hello, World! up to loops — for your labs and the Programming playground.",
          "materials": [
            "Code editor or IDE",
            "Programming playground on this site"
          ],
          "steps": [],
          "safety": "Tip: paste a template into NetBeans or the Programming playground, tweak it, and run it to see the result.",
          "templates": [
            {
              "title": "Hello, World!",
              "caption": "Print a greeting",
              "code": "public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, World!\");\n    }\n}"
            },
            {
              "title": "Variables & Output",
              "caption": "Store values and print them",
              "code": "public class Main {\n    public static void main(String[] args) {\n        String name = \"Jiro\";\n        int age = 20;\n        double height = 1.75;\n\n        System.out.println(\"Name: \" + name);\n        System.out.println(\"Age: \" + age);\n        System.out.println(\"Height: \" + height);\n    }\n}"
            },
            {
              "title": "Read Input",
              "caption": "Ask for a name and greet the user",
              "code": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n\n        System.out.print(\"Enter your name: \");\n        String name = input.nextLine();\n        System.out.println(\"Hello, \" + name + \"!\");\n        input.close();\n    }\n}"
            },
            {
              "title": "If / Else",
              "caption": "Check whether a number is positive, negative, or zero",
              "code": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner input = new Scanner(System.in);\n\n        System.out.print(\"Enter a number: \");\n        int number = input.nextInt();\n\n        if (number > 0) {\n            System.out.println(number + \" is positive.\");\n        } else if (number < 0) {\n            System.out.println(number + \" is negative.\");\n        } else {\n            System.out.println(\"The number is zero.\");\n        }\n        input.close();\n    }\n}"
            },
            {
              "title": "For Loop",
              "caption": "Count from 1 to 5",
              "code": "public class Main {\n    public static void main(String[] args) {\n        for (int i = 1; i <= 5; i++) {\n            System.out.println(\"Count: \" + i);\n        }\n    }\n}"
            },
            {
              "title": "While Loop",
              "caption": "Count down from 5 to 1",
              "code": "public class Main {\n    public static void main(String[] args) {\n        int count = 5;\n\n        while (count >= 1) {\n            System.out.println(\"Countdown: \" + count);\n            count--;\n        }\n\n        System.out.println(\"Liftoff!\");\n    }\n}"
            },
            {
              "title": "Arrays & For-Each Loop",
              "caption": "Sum an int array and compute its average",
              "code": "public class Main {\n    public static void main(String[] args) {\n        int[] scores = {90, 85, 78, 92};\n        int total = 0;\n\n        for (int score : scores) {\n            total += score;\n        }\n\n        double average = (double) total / scores.length;\n        System.out.println(\"Total: \" + total);\n        System.out.println(\"Average: \" + average);\n    }\n}"
            },
            {
              "title": "Class & Encapsulation",
              "caption": "Private fields with validated setters and getters",
              "code": "class Student {\n    private String name;\n    private int age;\n\n    public String getName() { return name; }\n    public void setName(String name) { this.name = name; }\n\n    public int getAge() { return age; }\n    public void setAge(int age) {\n        if (age >= 1 && age <= 120) {\n            this.age = age;\n        } else {\n            System.out.println(\"Invalid age: \" + age);\n        }\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student();\n        s.setName(\"Ana\");\n        s.setAge(20);\n        s.setAge(-5); // rejected\n        System.out.println(s.getName() + \" (\" + s.getAge() + \")\");\n    }\n}"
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
