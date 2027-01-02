/* ============================================================
   SUBJECT — Application Development (Python)
   Prelim populated from source material; other terms are null (blank).
   Includes labLessons (installation + laboratory) and code templates.
   ============================================================ */

export const python = {
  "id": "python",
  "name": "Application Development",
  "track": "Python",
  "code": "IT 207",
  "format": "LEC + LAB",
  "desc": "Learn to program in Python — setup, syntax, variables, data types, and quick automation.",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Introduction to Python",
          "mins": 12,
          "objectives": [
            "By the end of this lesson you can explain who created Python and place its key releases on a timeline.",
            "By the end of this lesson you can distinguish a program from a script.",
            "By the end of this lesson you can install Python 3, write a .py file, and run it in IDLE."
          ],
          "topics": [
            {
              "title": "What Python is & who created it",
              "body": [
                "Python is a high-level, readable, dynamically typed language created by Guido van Rossum. Conceived in the late 1980s, it was designed to be simple and accessible, inspired by the ABC language.",
                "Version 0.9.0 was its first release in February 1991, and Python 3.0 arrived in December 2008. That clean, readable design is a large part of why Python is easy to learn and share with others."
              ],
              "visual": {
                "type": "flow",
                "title": "Python timeline",
                "hint": "Click a milestone to inspect it",
                "steps": [
                  {
                    "label": "Conceived",
                    "meta": "Late 1980s",
                    "detail": "Guido van Rossum begins designing Python, inspired by the ABC language."
                  },
                  {
                    "label": "First release",
                    "meta": "Feb 1991",
                    "detail": "Version 0.9.0 is released — the first public version of Python."
                  },
                  {
                    "label": "Python 3.0",
                    "meta": "Dec 2008",
                    "detail": "Python 3.0 arrives, modernizing the language."
                  },
                  {
                    "label": "Python 3 today",
                    "meta": "Modern",
                    "detail": "Readable syntax, a large standard library, and a huge third-party ecosystem."
                  }
                ]
              }
            },
            {
              "title": "Programs vs scripts",
              "body": [
                "A program is a larger, structured, compiled set of instructions — such as an operating system or a word processor. A script is a smaller, uncompiled set of instructions run directly by an interpreter like Python.",
                "Because you can write and run a script quickly, scripts are well suited to automating repetitive tasks."
              ],
              "visual": {
                "type": "compare",
                "title": "Program vs script",
                "hint": "Click a side to focus it",
                "left": {
                  "title": "Program",
                  "tagline": "Larger, structured, compiled",
                  "points": [
                    "Example: an operating system",
                    "Example: a word processor",
                    "Compiled before it runs",
                    "Built for larger, structured systems"
                  ]
                },
                "right": {
                  "title": "Script",
                  "tagline": "Smaller, uncompiled, interpreted",
                  "points": [
                    "Run directly by an interpreter like Python",
                    "Written and run quickly",
                    "Great for automating repetitive tasks",
                    "Often saved as a .py file"
                  ]
                },
                "note": "The same Python file can be a quick script today and the start of a larger program tomorrow."
              }
            },
            {
              "title": "Install Python and run a .py file",
              "body": [
                "Install Python 3 from python.org/downloads. Open IDLE (it ships with Python) or an editor such as VS Code, create a new file, and save it with a .py extension.",
                "Write print('Hello, World!'), save the file, and run it — press F5 in IDLE, or run python hello.py from a terminal."
              ],
              "code": {
                "caption": "Try it — first_program.py",
                "code": "print('Hello, World!')\n\n# Comments start with a hash and are ignored by Python\nprint('Python 3 is running')"
              },
              "visual": {
                "type": "order",
                "title": "Write and run your first script",
                "hint": "Click the steps in the right order",
                "prompt": "Put the steps in order.",
                "steps": [
                  "Install Python 3 from python.org/downloads",
                  "Open IDLE or VS Code and create a new file",
                  "Save the file with a .py extension, e.g. hello.py",
                  "Write print('Hello, World!')",
                  "Run it with F5 in IDLE or python hello.py in a terminal"
                ]
              }
            },
            {
              "title": "Reading Python code & where it is used",
              "body": [
                "Python is used in web development, data analysis, AI, automation, and scientific computing. A print() call is a built-in function, and lines starting with # are comments that the interpreter ignores.",
                "Statements end at the newline rather than with a semicolon, and blocks are grouped by indentation. That clean layout is why Python is considered easy to learn and share."
              ],
              "visual": {
                "type": "cards",
                "title": "Python building blocks",
                "hint": "Click a card to flip it",
                "cards": [
                  {
                    "front": "print()",
                    "back": "Built-in function that displays output"
                  },
                  {
                    "front": "# comment",
                    "back": "Lines starting with # are ignored by the interpreter"
                  },
                  {
                    "front": "Newline",
                    "back": "Ends a statement — no semicolon needed"
                  },
                  {
                    "front": "Indentation",
                    "back": "Groups blocks of code instead of braces"
                  },
                  {
                    "front": "Real-world uses",
                    "back": "Web development, data analysis, AI, automation, scientific computing"
                  },
                  {
                    "front": "python hello.py",
                    "back": "Runs a saved script from the terminal"
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Python was created by Guido van Rossum; version 0.9.0 was released in February 1991 and Python 3.0 in December 2008.",
            "Programs are larger, structured, and compiled; scripts are smaller, uncompiled, and run by an interpreter.",
            "Install Python 3 from python.org/downloads, save code in a .py file, and run it in IDLE with F5.",
            "Python is used for web development, data analysis, AI, automation, and scientific computing.",
            "print() displays output; comments begin with # and are ignored."
          ],
          "check": {
            "question": "Which of these is the best example of a script rather than a program?",
            "options": [
              "An operating system",
              "A word processor",
              "A short Python file that renames 200 files in a folder",
              "A compiled database engine"
            ],
            "answer": 2,
            "explain": "Scripts are smaller, uncompiled instructions run directly by an interpreter, which makes them ideal for automating repetitive tasks such as batch-renaming files."
          }
        },
        {
          "title": "How Python Runs & Strings",
          "mins": 12,
          "objectives": [
            "By the end of this lesson you can list real-world domains and libraries where Python is used.",
            "By the end of this lesson you can describe the three stages of Python execution in order.",
            "By the end of this lesson you can use indexing, negative indexes, slicing, and len() on strings, and explain why strings are immutable."
          ],
          "topics": [
            {
              "title": "Real-world domains & libraries",
              "body": [
                "Python can power web apps (Django, Flask), data science (NumPy, pandas, Matplotlib), machine learning and AI (TensorFlow, Keras, PyTorch), automation and scripting, game development (Pygame), desktop GUIs (Tkinter), and database work.",
                "Its large standard library and third-party ecosystem are a big reason it is used across so many fields."
              ],
              "visual": {
                "type": "cards",
                "title": "Python in the real world",
                "hint": "Flip a card to see its libraries",
                "cards": [
                  {
                    "front": "Web apps",
                    "back": "Django, Flask"
                  },
                  {
                    "front": "Data science",
                    "back": "NumPy, pandas, Matplotlib"
                  },
                  {
                    "front": "Machine learning & AI",
                    "back": "TensorFlow, Keras, PyTorch"
                  },
                  {
                    "front": "Game development",
                    "back": "Pygame"
                  },
                  {
                    "front": "Desktop GUIs",
                    "back": "Tkinter"
                  },
                  {
                    "front": "Automation & databases",
                    "back": "Scripts for repetitive tasks plus database work"
                  }
                ]
              }
            },
            {
              "title": "Three stages of execution",
              "body": [
                "Python code executes in three conceptual stages. Parsing reads the source code and turns it into an abstract syntax tree (AST). Compilation turns that tree into bytecode, an intermediate, lower-level representation.",
                "Execution then runs that bytecode on the Python interpreter. Even though Python is usually called an interpreted language, it still compiles your source to bytecode before running it."
              ],
              "visual": {
                "type": "flow",
                "title": "From source to running code",
                "hint": "Click a stage to inspect it",
                "steps": [
                  {
                    "label": "Parsing",
                    "meta": "Source → AST",
                    "detail": "The interpreter reads your source code and turns it into an abstract syntax tree (AST)."
                  },
                  {
                    "label": "Compilation",
                    "meta": "AST → bytecode",
                    "detail": "The AST is translated into bytecode — an intermediate, lower-level representation."
                  },
                  {
                    "label": "Execution",
                    "meta": "Bytecode runs",
                    "detail": "The Python interpreter executes the bytecode, producing your program's output."
                  }
                ]
              }
            },
            {
              "title": "Strings & immutability",
              "body": [
                "A string is a sequence of characters written between single or double quotes, such as 'Python' or \"hello\". Strings are immutable: once created, their contents cannot change.",
                "A method like .upper() does not edit the original string — it returns a new one, and assigning to a single position such as text[0] = 'J' raises a TypeError."
              ],
              "visual": {
                "type": "sort",
                "title": "Works or raises TypeError?",
                "hint": "Classify each item into the right bucket",
                "prompt": "Sort each item: does it work on a string or raise TypeError?",
                "categories": [
                  "Works on a string",
                  "Raises TypeError"
                ],
                "items": [
                  {
                    "text": "text[0]",
                    "category": 0,
                    "explain": "Reading a character by index is valid."
                  },
                  {
                    "text": "text[-1]",
                    "category": 0,
                    "explain": "A negative index reads from the end."
                  },
                  {
                    "text": "text[0:3]",
                    "category": 0,
                    "explain": "Slicing returns a new string."
                  },
                  {
                    "text": "len(text)",
                    "category": 0,
                    "explain": "len() returns the number of characters."
                  },
                  {
                    "text": "text.upper()",
                    "category": 0,
                    "explain": "Returns a new uppercase string; the original is unchanged."
                  },
                  {
                    "text": "text[0] = 'J'",
                    "category": 1,
                    "explain": "Strings are immutable, so assigning to a position raises TypeError."
                  }
                ]
              }
            },
            {
              "title": "Indexing, slicing & len()",
              "body": [
                "Characters are accessed with square brackets and an index that starts at 0, so text[0] gives the first character; a negative index counts from the end, so text[-1] gives the last. len(text) returns the number of characters.",
                "Slicing extracts a range with text[start:end], including start and excluding end: 'Python'[0:3] is 'Pyt' and 'Python'[1:4] is 'yth'. An out-of-range index raises IndexError, while an end beyond the length is safely clipped."
              ],
              "code": {
                "caption": "Try it — string indexing and slicing",
                "code": "text = 'Python'\nprint(text[0])      # P\nprint(text[-1])     # n\nprint(text[0:3])    # Pyt\nprint(text[1:4])    # yth\nprint(len(text))    # 6\n\n# Strings are immutable: the next line would raise TypeError\n# text[0] = 'J'"
              },
              "visual": {
                "type": "trace",
                "title": "Trace these expressions",
                "hint": "Use Next and Prev to step through the code",
                "caption": "Trace the string operations",
                "columns": [
                  "text",
                  "output"
                ],
                "rows": [
                  {
                    "line": "text = 'Python'",
                    "values": {
                      "text": "'Python'",
                      "output": "—"
                    },
                    "note": "Stores the six-character string."
                  },
                  {
                    "line": "print(text[0])",
                    "values": {
                      "text": "'Python'",
                      "output": "P"
                    },
                    "note": "Index 0 is the first character."
                  },
                  {
                    "line": "print(text[-1])",
                    "values": {
                      "text": "'Python'",
                      "output": "n"
                    },
                    "note": "Negative indexes count from the end: -1 is the last character."
                  },
                  {
                    "line": "print(text[0:3])",
                    "values": {
                      "text": "'Python'",
                      "output": "Pyt"
                    },
                    "note": "Start 0 is included, end 3 is excluded."
                  },
                  {
                    "line": "print(len(text))",
                    "values": {
                      "text": "'Python'",
                      "output": "6"
                    },
                    "note": "len() counts the characters."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Python runs code in three conceptual stages: parsing to an AST, compilation to bytecode, then execution by the interpreter.",
            "Strings are sequences of characters and are immutable; methods return new strings instead of changing the original.",
            "Indexing starts at 0, negative indexes count from the end (-1 is the last character), and slicing s[start:end] includes start but excludes end.",
            "len() returns the number of characters in a string.",
            "Python is used for web apps (Django, Flask), data science (NumPy, pandas, Matplotlib), AI/ML (TensorFlow, Keras, PyTorch), automation, games (Pygame), GUIs (Tkinter), and databases."
          ],
          "check": {
            "question": "What does 'Python'[1:4] evaluate to?",
            "options": [
              "Pyt",
              "yth",
              "tho",
              "Python"
            ],
            "answer": 1,
            "explain": "A slice includes the start index and excludes the end index, so index 1 ('y'), 2 ('t'), and 3 ('h') are taken: 'yth'. 'Pyt' would be 'Python'[0:3]."
          }
        },
        {
          "title": "Variables & Naming",
          "mins": 11,
          "objectives": [
            "By the end of this lesson you can define a variable and explain what dynamic typing means.",
            "By the end of this lesson you can apply Python's naming rules and multi-word naming conventions.",
            "By the end of this lesson you can combine text and values using print(), f-strings, .format(), and str()."
          ],
          "topics": [
            {
              "title": "Variables & dynamic typing",
              "body": [
                "A variable is a name that refers to a value stored in memory. You create one with an assignment such as age = 26. Python is dynamically typed: you never write a type declaration, the interpreter infers the type from the value.",
                "A variable can later be reassigned to a different type while the program runs. That flexibility is convenient for scripts, but clear descriptive names help you and others track what each value represents."
              ],
              "visual": {
                "type": "trace",
                "title": "Trace the reassignment",
                "hint": "Step through each line with Next",
                "caption": "Trace age as its type changes",
                "columns": [
                  "age",
                  "type"
                ],
                "rows": [
                  {
                    "line": "age = 26",
                    "values": {
                      "age": "26",
                      "type": "int"
                    },
                    "note": "Python infers the type from the value — no declaration needed."
                  },
                  {
                    "line": "print(age)",
                    "values": {
                      "age": "26",
                      "type": "int"
                    },
                    "note": "Prints the current value: 26"
                  },
                  {
                    "line": "age = 'twenty-six'",
                    "values": {
                      "age": "'twenty-six'",
                      "type": "str"
                    },
                    "note": "Reassignment is allowed: age now holds text instead of a number."
                  },
                  {
                    "line": "print(type(age))",
                    "values": {
                      "age": "'twenty-six'",
                      "type": "str"
                    },
                    "note": "Prints <class 'str'> — the type follows the current value."
                  }
                ]
              }
            },
            {
              "title": "Naming rules & conventions",
              "body": [
                "Naming rules: a name must start with a letter or an underscore, never a number; it may contain only letters, digits, and underscores; names are case-sensitive, so age and Age are different; and keywords such as if, for, class, and def cannot be used as names.",
                "For conventions, multi-word variables and functions use snake_case (my_variable_name); class names use PascalCase (MyClass). camelCase (myVariableName) is common elsewhere but is not Python's usual style."
              ],
              "visual": {
                "type": "sort",
                "title": "Valid Python names",
                "hint": "Classify each candidate name",
                "prompt": "Sort each name: is it a valid Python variable name?",
                "categories": [
                  "Valid name",
                  "Invalid name"
                ],
                "items": [
                  {
                    "text": "my_variable_name",
                    "category": 0,
                    "explain": "snake_case with letters and underscores — valid."
                  },
                  {
                    "text": "_total",
                    "category": 0,
                    "explain": "Starting with an underscore is allowed."
                  },
                  {
                    "text": "Age",
                    "category": 0,
                    "explain": "Valid — and different from age because names are case-sensitive."
                  },
                  {
                    "text": "2nd_name",
                    "category": 1,
                    "explain": "A name cannot start with a digit."
                  },
                  {
                    "text": "second-name",
                    "category": 1,
                    "explain": "Hyphens are not allowed; only letters, digits, and underscores."
                  },
                  {
                    "text": "class",
                    "category": 1,
                    "explain": "class is a Python keyword, so it cannot be used as a name."
                  }
                ]
              }
            },
            {
              "title": "print(), f-strings & formatting",
              "body": [
                "print() displays values to the screen. f-strings such as f'Hello, {name}!' embed expressions directly inside braces, while .format() builds text like 'Hello, {}!'.format(name).",
                "The + operator joins strings, but it cannot mix a string with a number — convert numbers with str(height) first, or Python raises a TypeError."
              ],
              "code": {
                "caption": "Try it — variables and f-strings",
                "code": "first_name = 'James'\nage = 26\nheight = 173.6\n\nprint(f'Name: {first_name}, Age: {age}, Height: {height}')\nprint('Hello, {}!'.format(first_name))\nprint('Height ' + str(height))\n\n# Dynamic typing: the same name can point to another type\nage = 'twenty-six'\nprint(type(age))    # <class 'str'>"
              },
              "visual": {
                "type": "compare",
                "title": "f-string vs .format()",
                "hint": "Click a side to focus it",
                "left": {
                  "title": "f-string",
                  "tagline": "Modern and readable",
                  "points": [
                    "f'Name: {first_name}, Age: {age}'",
                    "Embeds expressions directly inside braces",
                    "Reads naturally when mixing text and values",
                    "Available in Python 3.6 and later"
                  ]
                },
                "right": {
                  "title": ".format()",
                  "tagline": "Placeholder style",
                  "points": [
                    "'Hello, {}!'.format(first_name)",
                    "Braces are replaced by the arguments you pass",
                    "Common in older Python codebases",
                    "Useful when reusing a template string"
                  ]
                },
                "note": "Joining with + needs str(height) first — a string and a number cannot be added directly."
              }
            }
          ],
          "keyPoints": [
            "A variable is a name bound to a value; Python is dynamically typed, so no type declaration is needed and types can change on reassignment.",
            "Names may contain letters, digits, and underscores, must not start with a digit, are case-sensitive, and cannot be keywords.",
            "Use snake_case for variables and functions and PascalCase for classes; camelCase is typical in other languages.",
            "print() displays values; f-strings, .format(), and str() with + combine text and values.",
            "Joining a string and a number with + without str() raises a TypeError."
          ],
          "check": {
            "question": "Which variable name follows Python's rules and the snake_case convention?",
            "options": [
              "2nd_name",
              "second-name",
              "second_name",
              "Second Name"
            ],
            "answer": 2,
            "explain": "second_name starts with a letter, contains only letters and underscores, and uses snake_case. Names cannot start with a digit, contain hyphens, or contain spaces."
          }
        },
        {
          "title": "Basic Data Types & User Input",
          "mins": 12,
          "objectives": [
            "By the end of this lesson you can identify Python's core types (int, float, str, bool) and its four main collections.",
            "By the end of this lesson you can choose between list, tuple, dictionary, and set based on order, mutability, and uniqueness.",
            "By the end of this lesson you can read numeric input with input() and convert it using int() or float()."
          ],
          "topics": [
            {
              "title": "Core types",
              "body": [
                "Core Python types include int for whole numbers such as 42, float for decimals such as 3.14, str for text such as 'hello', and bool for True or False.",
                "Notice that True and False are capitalized in Python. The type() function tells you the type of any value."
              ],
              "visual": {
                "type": "cards",
                "title": "Core Python types",
                "hint": "Flip a card to check its meaning",
                "cards": [
                  {
                    "front": "int",
                    "back": "Whole numbers like 42"
                  },
                  {
                    "front": "float",
                    "back": "Decimal numbers like 3.14"
                  },
                  {
                    "front": "str",
                    "back": "Text like 'hello'"
                  },
                  {
                    "front": "bool",
                    "back": "True or False — capitalized in Python"
                  },
                  {
                    "front": "type(value)",
                    "back": "Returns the type of any value"
                  }
                ]
              }
            },
            {
              "title": "Collections: list, tuple, dictionary, set",
              "body": [
                "Collections extend these core types. A list is ordered and mutable, written with square brackets such as [1, 2, 3]. A tuple is ordered and immutable, written with parentheses such as (1, 2, 3).",
                "A dictionary stores key-value pairs such as {'name': 'James'} and is accessed by key. A set stores unique items with no duplicates, such as {1, 2, 2, 3} becoming {1, 2, 3}."
              ],
              "code": {
                "caption": "Try it — list, tuple, dictionary, and set",
                "code": "scores = [80, 90, 85]             # list: ordered and mutable\nscores.append(95)\n\ncoords = (10, 20)                 # tuple: ordered and immutable\nstudent = {'name': 'Ana', 'age': 20}  # dict: key-value pairs\nunique_nums = {1, 2, 2, 3}        # set: duplicates removed\n\nprint('List:', scores)\nprint('Tuple:', coords[0])\nprint('Dict:', student['name'])\nprint('Set:', unique_nums)"
              },
              "visual": {
                "type": "sort",
                "title": "Which collection is it?",
                "hint": "Classify each clue into its collection",
                "prompt": "Sort each clue into the right collection.",
                "categories": [
                  "list",
                  "tuple",
                  "dictionary",
                  "set"
                ],
                "items": [
                  {
                    "text": "Ordered and mutable — [1, 2, 3]",
                    "category": 0,
                    "explain": "Square brackets create a list; its items can be changed."
                  },
                  {
                    "text": "Ordered and immutable — (1, 2, 3)",
                    "category": 1,
                    "explain": "Parentheses create a tuple; its items cannot be changed."
                  },
                  {
                    "text": "Stores key-value pairs like {'name': 'James'}",
                    "category": 2,
                    "explain": "A dictionary maps keys to values."
                  },
                  {
                    "text": "Accessed by key instead of position",
                    "category": 2,
                    "explain": "That is how a dictionary is read."
                  },
                  {
                    "text": "{1, 2, 2, 3} becomes {1, 2, 3}",
                    "category": 3,
                    "explain": "A set keeps only unique items."
                  },
                  {
                    "text": "Created with square brackets",
                    "category": 0,
                    "explain": "Square brackets are list syntax."
                  }
                ]
              }
            },
            {
              "title": "User input & type conversion",
              "body": [
                "input() reads a line of text typed by the user. Because input() always returns a string, it cannot be used directly for arithmetic; convert it with int() for whole numbers or float() for decimals.",
                "The common pattern is x = int(input('Enter a number: ')) — prompt, read, and convert in one step. Printing multiple values with a comma inserts a space automatically, and int('abc') raises a ValueError."
              ],
              "code": {
                "caption": "Try it — add two numbers",
                "code": "x = int(input('Enter first number: '))\ny = int(input('Enter second number: '))\nprint('The sum is', x + y)\n\n# Bonus: show the types of the values you collected\nprint(type(x), type(x + y))"
              },
              "visual": {
                "type": "flow",
                "title": "From input() to a number",
                "hint": "Click a step to inspect it",
                "steps": [
                  {
                    "label": "Prompt",
                    "meta": "input()",
                    "detail": "input('Enter a number: ') shows the prompt and waits for the user to type."
                  },
                  {
                    "label": "Read text",
                    "meta": "'5' · str",
                    "detail": "input() always returns a string, even when the user types digits."
                  },
                  {
                    "label": "Convert",
                    "meta": "int()",
                    "detail": "int('5') produces the whole number 5; use float() for decimals."
                  },
                  {
                    "label": "Assign",
                    "meta": "x = 5",
                    "detail": "The converted value is stored in x, ready for arithmetic."
                  },
                  {
                    "label": "Calculate",
                    "meta": "x + 1 → 6",
                    "detail": "With both values as numbers, + adds them instead of raising a TypeError."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Core types: int (whole numbers), float (decimals), str (text), and bool (True or False).",
            "Collections: list (ordered, mutable), tuple (ordered, immutable), dictionary (key-value pairs), and set (unique items).",
            "input() always returns a string, so wrap it with int() or float() to do math.",
            "x = int(input('Enter a number: ')) reads, converts, and assigns in one step.",
            "int('abc') raises a ValueError; type() reveals the type of a value."
          ],
          "check": {
            "question": "A user types 5 in response to x = input('How many? '). What happens when you then run print(x + 1)?",
            "options": [
              "It prints 6",
              "It prints 51",
              "It raises a TypeError because x is a string and 1 is an int",
              "It automatically converts x to an int"
            ],
            "answer": 2,
            "explain": "input() returns the string '5'. Python 3 does not allow + between a str and an int (it raises TypeError) and does not auto-convert; wrap the input in int() first."
          }
        }
      ],
      "flashcards": [
        {
          "front": "Who created Python, and when was version 0.9.0 released?",
          "back": "Guido van Rossum; version 0.9.0 was released in February 1991. Python 3.0 followed in December 2008.",
          "hint": "Think of the creator's first name and an early 1990s release date."
        },
        {
          "front": "Differentiate a program from a script.",
          "back": "A program is larger, structured, and compiled; a script is smaller, uncompiled, and run directly by an interpreter.",
          "hint": "One is bigger and compiled; the other is smaller, interpreted, and good for automating tasks."
        },
        {
          "front": "What are the three stages of Python execution?",
          "back": "Parsing (source becomes an abstract syntax tree), compilation (the tree becomes bytecode), then execution of that bytecode by the interpreter.",
          "hint": "Start with reading the source, produce an intermediate form, then run it."
        },
        {
          "front": "Are Python strings mutable?",
          "back": "No — strings are immutable; methods return new strings, and assigning to a character raises a TypeError.",
          "hint": "Try assigning to a single character like text[0] and note the error."
        },
        {
          "front": "What type does input() always return, and how do you get a number from it?",
          "back": "A string (str). Convert it with int() or float() when you need a number.",
          "hint": "It gives back text, so convert it before doing arithmetic."
        },
        {
          "front": "Which collection stores key-value pairs, and which stores unique items?",
          "back": "A dictionary stores key-value pairs; a set stores unique items and removes duplicates.",
          "hint": "One maps keys to values; the other eliminates duplicates."
        },
        {
          "front": "How do negative indexes and slices work on Python strings?",
          "back": "Negative indexes count from the end (-1 is the last character). A slice s[start:end] includes start and excludes end, so 'Python'[0:3] is 'Pyt'.",
          "hint": "Start is included, end is excluded; -1 sits at the very end."
        },
        {
          "front": "What are Python's main variable naming rules and style conventions?",
          "back": "Start with a letter or underscore (never a digit), use only letters/digits/underscores, avoid keywords, and note case sensitivity. Use snake_case for variables/functions and PascalCase for classes.",
          "hint": "Think about underscores between words and why 2nd_name or class fails."
        }
      ],
      "quiz": [
        {
          "q": "Which statement about Python is true?",
          "options": [
            "Python requires explicit type declarations",
            "Python is dynamically typed",
            "Python strings are mutable",
            "Python scripts must be compiled by hand"
          ],
          "answer": 1,
          "explain": "Python is dynamically typed: it infers types at runtime, so no explicit type declaration is required."
        },
        {
          "q": "What does input() return?",
          "options": [
            "int",
            "float",
            "str",
            "bool"
          ],
          "answer": 2,
          "explain": "input() always returns text (a str), so numeric input must be converted with int() or float()."
        },
        {
          "q": "Which Python collection is ordered and immutable?",
          "options": [
            "list",
            "tuple",
            "set",
            "dict"
          ],
          "answer": 1,
          "explain": "A tuple is ordered and cannot be changed after creation. A list is ordered but mutable, a dict maps keys to values, and a set holds unique items."
        },
        {
          "q": "Which stage turns source code into an abstract syntax tree?",
          "options": [
            "Compilation",
            "Execution",
            "Parsing",
            "Linking"
          ],
          "answer": 2,
          "explain": "The interpreter parses source code into an abstract syntax tree (AST) first; compilation then turns the AST into bytecode before execution."
        },
        {
          "q": "What is the output of this code?\nname = 'Ana'\nprint(f'Hi, {name}!')",
          "options": [
            "Hi, name!",
            "Hi, {name}!",
            "Hi, Ana!",
            "A TypeError, because braces cannot appear in a string"
          ],
          "answer": 2,
          "explain": "An f-string evaluates the expression inside braces, so {name} is replaced by the value 'Ana', giving Hi, Ana!."
        },
        {
          "q": "What does 'Python'[-1] evaluate to?",
          "options": [
            "'P'",
            "'n'",
            "'o'",
            "An IndexError"
          ],
          "answer": 1,
          "explain": "Negative indexes count backward from the end of the string, so -1 returns the last character, 'n'."
        },
        {
          "q": "What happens when you run text = 'Python'; text[0] = 'J'?",
          "options": [
            "text becomes 'Jython'",
            "Python ignores the assignment and keeps 'Python'",
            "Python raises a TypeError because strings are immutable",
            "text becomes ['J', 'y', 't', 'h', 'o', 'n']"
          ],
          "answer": 2,
          "explain": "Python strings are immutable, so you cannot assign to an individual character index; attempting to do so raises a TypeError."
        },
        {
          "q": "Which expression safely joins text with an integer variable age = 20 without raising a TypeError?",
          "options": [
            "'Age: ' + age",
            "'Age: ' + str(age)",
            "'Age: ' - age",
            "int('Age: ') + age"
          ],
          "answer": 1,
          "explain": "In Python 3, + cannot combine a str and an int directly. Converting the number with str(age) (or using an f-string like f'Age: {age}') works cleanly."
        }
      ],
      "labLessons": [
        {
          "kind": "Installation",
          "title": "Install Python & IDLE",
          "mins": 10,
          "objective": "Install Python 3 on your computer, add it to PATH, and verify that Python and IDLE work from the command line.",
          "materials": [
            "Computer running Windows, macOS, or Linux",
            "Internet connection",
            "Installer from python.org/downloads",
            "Terminal (Command Prompt, PowerShell, or macOS/Linux Terminal)"
          ],
          "steps": [
            "Go to python.org/downloads in your browser and download the latest Python 3 installer for your operating system.",
            "Windows: run the installer and tick \"Add Python to PATH\" at the bottom of the first screen before clicking Install Now. macOS/Linux: open the downloaded package or use your system package manager.",
            "Open a terminal (Command Prompt or PowerShell on Windows, Terminal on macOS/Linux).",
            "Run python --version (or python3 --version on macOS/Linux) and confirm it prints Python 3.x.",
            "Launch IDLE from the Start menu or Applications folder and confirm the Python Shell window opens.",
            "In the IDLE Shell, type print('Hello, World!') at the >>> prompt and press Enter; confirm the greeting appears."
          ],
          "safety": "On Windows, forgetting \"Add Python to PATH\" is the usual cause of 'python is not recognized' — re-run the installer and choose Modify to add it."
        },
        {
          "kind": "Installation",
          "title": "Set Up VS Code for Python",
          "mins": 10,
          "objective": "Install Visual Studio Code, add the Python extension, select your Python 3 interpreter, and run a .py file.",
          "materials": [
            "Python 3 already installed (see lab 01)",
            "Visual Studio Code from code.visualstudio.com",
            "Internet connection for the extension",
            "A project folder for your practice files"
          ],
          "steps": [
            "Download and install Visual Studio Code from code.visualstudio.com, then open it.",
            "Open the Extensions view (Ctrl+Shift+X or Cmd+Shift+X), search for Python, and install Microsoft's Python extension.",
            "Create a new file with File > New Text File, then save it as hello.py in your project folder.",
            "Open the Command Palette (Ctrl+Shift+P or Cmd+Shift+P), run \"Python: Select Interpreter\", and choose your installed Python 3 interpreter.",
            "Type print('Hello from VS Code!') in hello.py and save the file.",
            "Click the Run triangle in the top-right corner (or press F5); confirm the greeting appears in the integrated terminal."
          ],
          "safety": "If VS Code cannot find Python, select the interpreter again or add Python's install folder to PATH. Keep your practice files in one folder."
        },
        {
          "kind": "Laboratory",
          "title": "Hello & Sum Program in IDLE",
          "mins": 20,
          "objective": "Create and run a Python file that prints a greeting with variables and an f-string, then reads two numbers and prints their sum.",
          "materials": [
            "Computer with Python 3 (python.org/downloads)",
            "IDLE or VS Code",
            "Terminal (optional)",
            "Sample inputs 12 and 30",
            "Notebook or notes app for recording output"
          ],
          "steps": [
            "Open IDLE (or VS Code), create a new file, and save it as hello.py.",
            "Write print('Hello, World!') and press F5 to run it; confirm the output.",
            "Add variables for your name and age, then print them with an f-string, for example print(f'Name: {name}, Age: {age}').",
            "Replace the code with a program that reads two numbers using int(input(...)) and prints their sum.",
            "Run it with sample inputs 12 and 30 (expected sum 42), then try typing a word into int() to see the ValueError and note the message.",
            "Save the final hello.py, copy its output into your notes, and explain in one sentence why int('abc') fails."
          ],
          "safety": "Check indentation and quotes when errors appear; a ValueError from int('abc') is expected behavior. Only run code you understand."
        },
        {
          "kind": "Laboratory",
          "title": "Strings, Variables & f-Strings Practice",
          "mins": 25,
          "objective": "Practice reassigning variables, indexing and slicing strings, and formatting output with f-strings and str().",
          "materials": [
            "Python 3 with IDLE or VS Code",
            "New file saved as strings_practice.py",
            "Terminal (optional)",
            "The lesson 2 and 3 code samples for reference"
          ],
          "steps": [
            "Create a new file named strings_practice.py and assign text = 'Python' plus your first name and height in meters as variables.",
            "Print text[0], text[-1], text[0:3], text[1:4], and len(text); check the outputs match P, n, Pyt, yth, and 6.",
            "Try text[0] = 'J', run the file, and record the TypeError message; then remove that line.",
            "Print an uppercase copy with print(text.upper()) and confirm text itself is unchanged when printed again.",
            "Use an f-string to print a sentence with your name and height, then print the same height joined with + using str(height).",
            "Reassign one of your variables to a value of a different type (for example age = 'twenty-six') and use type() to show the new type."
          ],
          "safety": "Keep quotes matched and remove the intentional TypeError line before moving on; type errors are normal while learning."
        },
        {
          "kind": "Templates",
          "title": "Python Code Templates",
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
              "code": "print(\"Hello, World!\")"
            },
            {
              "title": "Variables & Output",
              "caption": "Store values and print them",
              "code": "name = \"Jiro\"\nage = 20\nheight = 1.75\n\nprint(\"Name:\", name)\nprint(\"Age:\", age)\nprint(\"Height:\", height)"
            },
            {
              "title": "Read Input",
              "caption": "Ask for a name and greet the user",
              "code": "name = input(\"Enter your name: \")\nprint(\"Hello,\", name + \"!\")"
            },
            {
              "title": "If / Else",
              "caption": "Check whether a number is positive, negative, or zero",
              "code": "number = int(input(\"Enter a number: \"))\n\nif number > 0:\n    print(number, \"is positive.\")\nelif number < 0:\n    print(number, \"is negative.\")\nelse:\n    print(\"The number is zero.\")"
            },
            {
              "title": "For Loop",
              "caption": "Count from 1 to 5",
              "code": "for i in range(1, 6):\n    print(\"Count:\", i)"
            },
            {
              "title": "While Loop",
              "caption": "Count down from 5 to 1",
              "code": "count = 5\n\nwhile count >= 1:\n    print(\"Countdown:\", count)\n    count -= 1\n\nprint(\"Liftoff!\")"
            },
            {
              "title": "Strings & Slicing",
              "caption": "Index, slice, and format strings with f-strings",
              "code": "word = \"Python\"\nprint(f\"First: {word[0]}, Last: {word[-1]}\")\nprint(f\"Slice [0:3]: {word[0:3]}\")\nprint(f\"Length: {len(word)}, Upper: {word.upper()}\")"
            },
            {
              "title": "Lists & Dictionaries",
              "caption": "Store a list of scores and a student record",
              "code": "scores = [88, 92, 79]\nscores.append(95)\n\nstudent = {\"name\": \"Jiro\", \"course\": \"IT 207\"}\navg = sum(scores) / len(scores)\n\nprint(f\"{student['name']} ({student['course']}) average: {avg:.1f}\")"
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
