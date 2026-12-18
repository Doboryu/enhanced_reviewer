/* ============================================================
   SUBJECT — Platform Technologies (Operating Systems)
   LEC-only subject. Prelim populated from source material; other terms are null (blank).
   ============================================================ */

export const platform = {
  "id": "platform",
  "name": "Platform Technologies",
  "track": "Operating Systems",
  "code": "IT 209",
  "format": "LEC",
  "desc": "How operating systems work — their functions, history, types, system architecture, and real components.",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Introduction to Operating Systems",
          "mins": 10,
          "objectives": [
            "Define an operating system and explain where it sits between hardware and applications.",
            "State the three main goals of an operating system.",
            "Identify the core and additional functions an OS performs and why each matters."
          ],
          "topics": [
            {
              "title": "What an OS Is and What It Aims For",
              "body": [
                "An operating system (OS) is system software that manages hardware and provides services to applications. It allocates CPU time, memory, and storage and keeps the platform stable, secure, and efficient — without it, programs would have to talk directly to hardware.",
                "OS goals: execute user programs and make solving problems easier, make the computer convenient to use, and use hardware efficiently. The OS is both a resource manager (deciding who gets the CPU, memory, and devices) and an extended machine (offering files and windows that are easier than raw hardware)."
              ],
              "code": {
                "caption": "OS as middleman between an application and the hardware (pseudocode)",
                "code": "app:  \"save my notes to notes.txt\"\nOS:   check permissions\n      -> send request to the file system\n      -> driver tells the disk controller to write data\n      -> return success or error to the app"
              },
              "visual": {
                "type": "flow",
                "title": "What happens when an app saves a file",
                "hint": "Click each step to see which part of the OS responds.",
                "steps": [
                  {
                    "label": "App asks to save",
                    "meta": "user program",
                    "detail": "The application requests a save of notes.txt instead of touching the disk hardware directly."
                  },
                  {
                    "label": "OS checks permissions",
                    "meta": "OS",
                    "detail": "The operating system checks that the program is allowed to write to the chosen location."
                  },
                  {
                    "label": "File system",
                    "meta": "OS",
                    "detail": "The file system turns the request into file data and decides where its blocks belong."
                  },
                  {
                    "label": "Driver → disk controller",
                    "meta": "OS → hardware",
                    "detail": "The device driver tells the disk controller to write the data onto storage."
                  },
                  {
                    "label": "Result returned",
                    "meta": "OS → app",
                    "detail": "The OS returns success or an error message to the application."
                  }
                ]
              }
            },
            {
              "title": "Core Functions of an OS",
              "body": [
                "Core functions are resource management (CPU, memory, storage, peripherals), process management, memory management, file system management, device management, and user interfaces — either a command-line interface (CLI) or a graphical user interface (GUI). Each function gives applications a controlled way to use hardware, while abstractions such as processes, files, and memory spaces hide hardware complexity."
              ],
              "visual": {
                "type": "cards",
                "title": "Core OS functions",
                "hint": "Click a card to reveal what it manages.",
                "cards": [
                  {
                    "front": "Process management",
                    "back": "Starts, schedules, pauses, and ends running programs."
                  },
                  {
                    "front": "Memory management",
                    "back": "Allocates and reclaims RAM and keeps programs apart."
                  },
                  {
                    "front": "File system management",
                    "back": "Organizes files, folders, permissions, and storage space."
                  },
                  {
                    "front": "Device management",
                    "back": "Uses drivers to control peripherals such as disks, keyboards, and displays."
                  },
                  {
                    "front": "User interface",
                    "back": "Exposes the OS through a CLI (text commands) or a GUI (windows, icons, pointer)."
                  }
                ]
              }
            },
            {
              "title": "Additional OS Functions",
              "body": [
                "Beyond the core, an OS provides security and access control (authentication, permissions, encryption), error handling and recovery, concurrency and synchronization so multiple tasks do not corrupt shared data, and networking and communication between machines and processes. Together these keep the system dependable and fair when many programs and users share it."
              ],
              "visual": {
                "type": "sort",
                "title": "Core or additional function?",
                "hint": "Choose the bucket for each item.",
                "prompt": "Sort each function into the right group.",
                "categories": [
                  "Core function",
                  "Additional function"
                ],
                "items": [
                  {
                    "text": "Memory management",
                    "category": 0,
                    "explain": "Allocating and reclaiming memory is a core function."
                  },
                  {
                    "text": "Security and access control",
                    "category": 1,
                    "explain": "Authentication, permissions, and encryption are additional functions."
                  },
                  {
                    "text": "File system management",
                    "category": 0,
                    "explain": "Organizing files and storage is a core function."
                  },
                  {
                    "text": "Error handling and recovery",
                    "category": 1,
                    "explain": "Detecting and recovering from errors is an additional function."
                  },
                  {
                    "text": "Device management",
                    "category": 0,
                    "explain": "Controlling peripherals through drivers is a core function."
                  },
                  {
                    "text": "Concurrency and synchronization",
                    "category": 1,
                    "explain": "Keeping multiple tasks from corrupting shared data is an additional function."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "An OS is system software that manages hardware and provides services to applications.",
            "Its three main goals: run user programs, make the computer convenient, and use hardware efficiently.",
            "Core functions: resource, process, memory, file system, device management, and user interfaces.",
            "Additional functions include security, error handling, concurrency, and networking.",
            "The OS works as both a resource manager and an extended machine."
          ],
          "check": {
            "question": "Which option best describes the main role of an operating system?",
            "options": [
              "A program that only compiles application source code",
              "System software that manages hardware and provides services to applications",
              "A collection of user documents stored on disk",
              "A hardware chip that executes instructions"
            ],
            "answer": 1,
            "explain": "An OS sits between hardware and applications: it allocates CPU, memory, and devices and exposes services such as processes and files."
          }
        },
        {
          "title": "History & Types of Operating Systems",
          "mins": 12,
          "objectives": [
            "Order the major milestones in OS history from early batch processing to modern systems.",
            "Match each era to the computing need that drove its operating systems.",
            "Distinguish the main OS types by users, tasks, and timing requirements."
          ],
          "topics": [
            {
              "title": "Timeline: Batch Systems to Windows NT",
              "body": [
                "Early batch systems such as GM-NAA I/O on the IBM 704 (1956) grouped similar jobs and ran them without user interaction, trading interactivity for efficient use of expensive hardware. Unix (1969) at Bell Labs brought a portable, multiuser, multitasking design that still influences Linux, macOS, and embedded systems.",
                "The PC era made the OS personal: PC DOS (1981) on the IBM PC, the Macintosh (1984) with windows, icons, and a mouse, and Windows 1.0 (1985) as a GUI on MS-DOS, followed by Linux (1991) and Windows NT 3.1 (1993) for servers and desktops."
              ],
              "code": {
                "caption": "OS milestones at a glance (reference timeline)",
                "code": "1956  GM-NAA I/O (batch processing) on the IBM 704\n1969  Unix development begins at Bell Labs\n1981  IBM PC ships with PC DOS\n1984  Apple Macintosh popularizes the GUI\n1985  Windows 1.0 released as a graphical environment on MS-DOS\n1991  Linus Torvalds releases the Linux kernel\n1993  Windows NT 3.1 released"
              },
              "visual": {
                "type": "flow",
                "title": "OS milestones",
                "hint": "Click a year to see why it mattered.",
                "steps": [
                  {
                    "label": "GM-NAA I/O",
                    "meta": "1956",
                    "detail": "Batch-processing system on the IBM 704; grouped jobs ran without user interaction."
                  },
                  {
                    "label": "Unix",
                    "meta": "1969",
                    "detail": "Bell Labs design: portable, multiuser, multitasking; ancestor of Linux and macOS."
                  },
                  {
                    "label": "IBM PC + PC DOS",
                    "meta": "1981",
                    "detail": "Brought a standard command-line platform to offices and homes."
                  },
                  {
                    "label": "Macintosh GUI",
                    "meta": "1984",
                    "detail": "Popularized windows, icons, and a mouse; Windows 1.0 followed on MS-DOS in 1985."
                  },
                  {
                    "label": "Linux kernel",
                    "meta": "1991",
                    "detail": "Linus Torvalds released an open-source kernel that reshaped servers and desktops."
                  },
                  {
                    "label": "Windows NT 3.1",
                    "meta": "1993",
                    "detail": "Designed for reliability and portability, shaping modern business computing."
                  }
                ]
              }
            },
            {
              "title": "Modern Eras of Operating Systems",
              "body": [
                "The 2000s brought mobile devices (Palm OS, Windows Mobile, iPhone, Android) and desktop updates (Windows XP, Mac OS X). The 2010s added the cloud, Chrome OS, and mobile dominance, while the 2020s focus on performance, security, compatibility, virtualization, and containers. Each era reflects the hardware and computing needs of its time."
              ],
              "visual": {
                "type": "cards",
                "title": "Eras at a glance",
                "hint": "Click a card to reveal its defining shift.",
                "cards": [
                  {
                    "front": "1950s–1970s",
                    "back": "Batch processing (GM-NAA I/O, 1956) and multiuser Unix (1969)."
                  },
                  {
                    "front": "1980s",
                    "back": "Personal computing: PC DOS command line (1981), Macintosh GUI (1984), Windows 1.0 (1985)."
                  },
                  {
                    "front": "1990s",
                    "back": "Open-source Linux kernel (1991) and reliable, portable Windows NT 3.1 (1993)."
                  },
                  {
                    "front": "2000s",
                    "back": "Mobile devices (Palm OS, Windows Mobile, iPhone, Android) and desktop updates (Windows XP, Mac OS X)."
                  },
                  {
                    "front": "2010s",
                    "back": "Cloud computing, Chrome OS, and mobile dominance."
                  },
                  {
                    "front": "2020s",
                    "back": "Performance, security, compatibility, virtualization, and containers."
                  }
                ]
              }
            },
            {
              "title": "OS Types by Users, Tasks, and Timing",
              "body": [
                "An OS type is defined by users, tasks, and timing. Single-user single-task systems (early PDAs) run one user and one task, while single-user multitasking systems (Windows, macOS) run several. Multiuser systems such as Unix/Linux serve many users; real-time OSes (VxWorks, QNX) must meet timing deadlines; distributed OSes (Amoeba) present networked machines as one system."
              ],
              "visual": {
                "type": "sort",
                "title": "Classify the OS type",
                "hint": "Choose the category for each system.",
                "prompt": "Sort each example into its OS category.",
                "categories": [
                  "Single-user",
                  "Multiuser",
                  "Real-time",
                  "Distributed"
                ],
                "items": [
                  {
                    "text": "Windows 11",
                    "category": 0,
                    "explain": "A single-user multitasking desktop OS."
                  },
                  {
                    "text": "macOS",
                    "category": 0,
                    "explain": "A single-user multitasking desktop OS."
                  },
                  {
                    "text": "Unix / Linux",
                    "category": 1,
                    "explain": "Multiuser, multitasking systems shared by many users."
                  },
                  {
                    "text": "VxWorks",
                    "category": 2,
                    "explain": "A real-time OS that must meet timing deadlines."
                  },
                  {
                    "text": "QNX",
                    "category": 2,
                    "explain": "A real-time OS; it is also an embedded OS."
                  },
                  {
                    "text": "Amoeba",
                    "category": 3,
                    "explain": "A distributed OS that presents networked machines as one system."
                  }
                ]
              }
            },
            {
              "title": "Network, Embedded, Mobile, and Desktop OSes",
              "body": [
                "Other categories describe where an OS runs: a network OS (NetWare, Windows Server) manages shared resources on a network, an embedded OS (QNX, embedded Linux/Yocto) runs inside dedicated devices, a mobile OS (Android, iOS) powers phones and tablets, and a desktop OS (Windows, macOS, Linux) serves general-purpose computers. A system can belong to more than one category — QNX is both an RTOS and an embedded OS."
              ],
              "visual": {
                "type": "cards",
                "title": "Specialized OS types",
                "hint": "Click a card to reveal its role and examples.",
                "cards": [
                  {
                    "front": "Network OS",
                    "back": "Manages shared files, printers, and users on a network — e.g. NetWare, Windows Server."
                  },
                  {
                    "front": "Embedded OS",
                    "back": "Runs inside dedicated devices with fixed functions — e.g. QNX, embedded Linux/Yocto."
                  },
                  {
                    "front": "Mobile OS",
                    "back": "Designed for phones and tablets — e.g. Android, iOS."
                  },
                  {
                    "front": "Desktop OS",
                    "back": "General-purpose personal computers — e.g. Windows, macOS, Linux."
                  },
                  {
                    "front": "Overlapping categories",
                    "back": "QNX is both a real-time OS and an embedded OS, showing one system can fit several types."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Batch processing (GM-NAA I/O, 1956) came first; Unix (1969) brought multiuser multitasking.",
            "The 1980s made the OS personal: PC DOS (1981), Macintosh GUI (1984), Windows 1.0 (1985).",
            "Linux (1991) and Windows NT (1993) shaped modern open-source and reliable business computing.",
            "An OS type is defined by users, tasks, and timing: single-user, multiuser, real-time, distributed, network, embedded, mobile, desktop.",
            "One OS can fit several categories at once, like QNX in real-time and embedded systems."
          ],
          "check": {
            "question": "Which system is recognized as an early batch-processing operating system on the IBM 704 (1956)?",
            "options": [
              "GM-NAA I/O",
              "Unix",
              "MS-DOS",
              "VxWorks"
            ],
            "answer": 0,
            "explain": "GM-NAA I/O ran on the IBM 704 in 1956 and is widely cited as the first batch-processing operating system."
          }
        },
        {
          "title": "Computer System & OS Architecture",
          "mins": 12,
          "objectives": [
            "Describe how CPU, memory hierarchy, I/O, and buses fit together in a computer system.",
            "Differentiate parallelism from concurrency and explain where networking, security, and reliability fit.",
            "Compare monolithic and layered OS architecture, and distinguish function calls from system calls."
          ],
          "topics": [
            {
              "title": "CPU, ISA, Memory Hierarchy, and Buses",
              "body": [
                "Computer system architecture defines how components interconnect: the CPU (the instruction set architecture, or ISA, is the contract between software and the processor, while microarchitecture is how a chip implements it), the memory hierarchy, I/O controllers and drivers, and buses.",
                "The memory hierarchy moves data from fast, small, expensive registers and cache to slower, larger, cheaper RAM and disk so the CPU rarely waits. The three main buses are the data bus (carries data), the address bus (selects memory locations or devices), and the control bus (read/write, interrupts, clock signals)."
              ],
              "visual": {
                "type": "layers",
                "title": "Memory hierarchy",
                "hint": "Click a layer to see its trade-off.",
                "layers": [
                  {
                    "label": "Registers",
                    "meta": "fastest · smallest",
                    "detail": "Inside the CPU; hold the values being used right now."
                  },
                  {
                    "label": "Cache",
                    "meta": "very fast · small",
                    "detail": "Copies of frequently used data kept close to the CPU to cut waiting."
                  },
                  {
                    "label": "RAM (main memory)",
                    "meta": "moderate · medium",
                    "detail": "Holds running programs and their working data."
                  },
                  {
                    "label": "Disk / SSD storage",
                    "meta": "slowest · largest · cheapest",
                    "detail": "Keeps files and programs permanently; far larger but much slower than RAM."
                  }
                ]
              }
            },
            {
              "title": "I/O Controllers and the Three Buses",
              "body": [
                "I/O controllers handle peripherals and talk to the CPU over buses, and device drivers are the OS software that controls each controller. The three main buses are the data bus (carries data values), the address bus (selects memory locations or devices), and the control bus (carries read/write commands, interrupts, and clock signals). Together they let the CPU exchange data with memory and devices."
              ],
              "visual": {
                "type": "cards",
                "title": "Buses and I/O building blocks",
                "hint": "Click a card to reveal its job.",
                "cards": [
                  {
                    "front": "Data bus",
                    "back": "Carries the actual data values between CPU, memory, and I/O devices."
                  },
                  {
                    "front": "Address bus",
                    "back": "Selects which memory location or device is being accessed."
                  },
                  {
                    "front": "Control bus",
                    "back": "Carries read/write commands, interrupts, and clock signals."
                  },
                  {
                    "front": "I/O controller",
                    "back": "Hardware that operates a peripheral and exchanges data over the buses."
                  },
                  {
                    "front": "Device driver",
                    "back": "OS software that controls a specific controller and hides its details from applications."
                  }
                ]
              }
            },
            {
              "title": "Parallelism, Concurrency, and System Services",
              "body": [
                "Parallelism runs tasks at the same time, such as two cores executing instructions simultaneously; concurrency lets tasks make progress over overlapping periods, such as one core rapidly switching between programs. Networking (NICs, switches, routers, protocols) connects systems, while security and reliability protect data, control access, and keep performance dependable."
              ],
              "visual": {
                "type": "compare",
                "title": "Parallelism vs concurrency",
                "hint": "Click a side to focus it.",
                "left": {
                  "title": "Parallelism",
                  "tagline": "at the same instant",
                  "points": [
                    "Two cores execute instructions simultaneously",
                    "Needs separate execution units",
                    "Adds throughput as units are added"
                  ]
                },
                "right": {
                  "title": "Concurrency",
                  "tagline": "overlapping progress",
                  "points": [
                    "One core rapidly switches between programs",
                    "Tasks overlap in time, not at the same instant",
                    "Keeps the system responsive to many tasks"
                  ]
                },
                "note": "One core switching between two programs is concurrency, not parallelism."
              }
            },
            {
              "title": "OS Architecture and System Calls",
              "body": [
                "OS architecture covers the kernel (manages CPU, memory, devices, and essential functions), the shell (CLI or GUI interface), device drivers, the file system, and system libraries. Monolithic kernels share core services in kernel space — fast direct calls but tightly coupled and fault-prone, though they can support loadable modules. Layered designs stack components, which is easier to maintain and test but potentially slower.",
                "Function calls call reusable code within a program and stay in user mode; system calls (syscalls) request kernel services — process control, file operations, and communication (pipes, sockets) — and switch into kernel mode so the OS can check permissions and do privileged work safely before returning."
              ],
              "code": {
                "caption": "System calls in a file operation (C / POSIX style)",
                "code": "int fd = open(\"notes.txt\", O_RDWR);  // ask the kernel to open a file\nread(fd, buffer, 100);               // copy file data into memory\nwrite(fd, \"hello\", 5);               // write data back to the file\nclose(fd);                           // release the file handle"
              },
              "visual": {
                "type": "trace",
                "title": "Trace a system-call file operation",
                "hint": "Use Next and Prev to step through the calls.",
                "caption": "Trace open → read → write → close",
                "columns": [
                  "fd",
                  "buffer"
                ],
                "rows": [
                  {
                    "line": "int fd = open(\"notes.txt\", O_RDWR);",
                    "values": {
                      "fd": "3",
                      "buffer": "—"
                    },
                    "note": "Kernel checks permissions and opens notes.txt; the file descriptor fd = 3 is returned."
                  },
                  {
                    "line": "read(fd, buffer, 100);",
                    "values": {
                      "fd": "3",
                      "buffer": "file bytes"
                    },
                    "note": "Kernel copies up to 100 bytes from the file into the buffer."
                  },
                  {
                    "line": "write(fd, \"hello\", 5);",
                    "values": {
                      "fd": "3",
                      "buffer": "file bytes"
                    },
                    "note": "Kernel writes 5 bytes to the file through the same descriptor."
                  },
                  {
                    "line": "close(fd);",
                    "values": {
                      "fd": "closed",
                      "buffer": "file bytes"
                    },
                    "note": "Kernel releases the file handle; the descriptor is no longer valid."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "The CPU executes instructions through its ISA; the memory hierarchy balances speed, capacity, and cost.",
            "Data, address, and control buses carry values, locations, and coordination signals respectively.",
            "Parallelism is simultaneous execution; concurrency is overlapping progress (e.g., one core switching tasks).",
            "Kernel, shell, drivers, file system, and libraries make up the OS structure; monolithic kernels are fast but tightly coupled while layered designs are maintainable but slower.",
            "System calls cross into the kernel for privileged services; ordinary function calls stay inside the program."
          ],
          "check": {
            "question": "A single CPU core rapidly switches between two programs so both make progress over time. Which term best describes this?",
            "options": [
              "Parallelism",
              "Concurrency",
              "Pipelining",
              "Virtualization"
            ],
            "answer": 1,
            "explain": "Concurrency is overlapping progress over time — here, via rapid switching on one core. Parallelism means tasks literally run at the same instant on separate execution units."
          }
        },
        {
          "title": "OS Components in Practice",
          "mins": 9,
          "objectives": [
            "Trace a real text-editor session across process, memory, file, and device management.",
            "Explain what the OS allocates and releases at each stage of an application's life.",
            "Map everyday actions such as typing, saving, and closing to the OS component responsible."
          ],
          "topics": [
            {
              "title": "Process Management: The Editor's Life Cycle",
              "body": [
                "Process management: opening a text editor starts a process; the OS tracks it, schedules it to run on the CPU, and releases its resources when it closes. The process includes the program code, its current activity, and a record the OS keeps so it can pause and resume execution."
              ],
              "visual": {
                "type": "order",
                "title": "Text-editor life cycle",
                "hint": "Click the steps in the correct order.",
                "prompt": "Put the editor steps in order.",
                "steps": [
                  "Open the editor — the OS creates and tracks a process",
                  "Type and edit — the OS schedules the process on the CPU",
                  "Save As — the OS writes the edits to a file called notes.txt",
                  "Close the editor — the OS removes the process and frees its resources"
                ]
              }
            },
            {
              "title": "Memory and File Management",
              "body": [
                "Memory management: the OS places the editor's code and working data in memory; typing updates working memory (RAM), not the disk. Saving asks the OS to write those changes to a file, and the OS decides which memory pages stay resident and which can be moved out when memory is tight.",
                "File management: Save As gives a filename and folder; the editor requests a file operation through the file system, which organizes the data so it can be found and reopened, and manages directories, permissions, free space, and where the file's blocks live on storage."
              ],
              "visual": {
                "type": "trace",
                "title": "Trace a text-editor session",
                "hint": "Step through each action to see what changes.",
                "caption": "User action → OS state",
                "columns": [
                  "RAM",
                  "Disk"
                ],
                "rows": [
                  {
                    "line": "Open editor",
                    "values": {
                      "RAM": "editor code loaded",
                      "Disk": "no file yet"
                    },
                    "note": "The OS creates the process and loads the editor's code and working data into memory."
                  },
                  {
                    "line": "Type a sentence",
                    "values": {
                      "RAM": "unsaved edits",
                      "Disk": "unchanged"
                    },
                    "note": "Typing updates working memory; nothing is written to disk until you save."
                  },
                  {
                    "line": "Save As notes.txt",
                    "values": {
                      "RAM": "edits kept",
                      "Disk": "blocks written"
                    },
                    "note": "The file system writes the changes to the chosen folder and filename on storage."
                  },
                  {
                    "line": "Close editor",
                    "values": {
                      "RAM": "pages reclaimed",
                      "Disk": "file remains"
                    },
                    "note": "Memory and file handles are released while the saved file stays on disk."
                  }
                ]
              }
            },
            {
              "title": "Device Management and Interrupts",
              "body": [
                "Device management: the keyboard supplies input, the display shows output, and drivers communicate with hardware, including storage. When you press a key, the device controller raises an interrupt, the driver handles the device, and the OS delivers the character to the editor process."
              ],
              "visual": {
                "type": "flow",
                "title": "From keypress to editor",
                "hint": "Click each step to follow the interrupt.",
                "steps": [
                  {
                    "label": "Key pressed",
                    "meta": "device",
                    "detail": "The keyboard controller detects the keypress and signals the CPU."
                  },
                  {
                    "label": "Interrupt raised",
                    "meta": "controller",
                    "detail": "The device controller raises an interrupt so the CPU stops and services the device."
                  },
                  {
                    "label": "Driver handles device",
                    "meta": "OS",
                    "detail": "The keyboard driver reads the character from the controller and translates it."
                  },
                  {
                    "label": "Character delivered",
                    "meta": "OS → editor",
                    "detail": "The OS delivers the character to the editor process, which updates the document."
                  },
                  {
                    "label": "Display updated",
                    "meta": "driver → screen",
                    "detail": "The display driver sends the updated text to the screen so you see the typed character."
                  }
                ]
              }
            },
            {
              "title": "Releasing Resources and Inspecting Managers",
              "body": [
                "When the editor closes, the OS releases its resources: the process entry is removed, its memory is reclaimed, open file handles are closed, and the devices are freed for other programs. This full cycle — start, run, save, close — is a compact picture of all the OS managers working together.",
                "On a terminal (Linux/macOS; similar tools exist on Windows) you can inspect each manager: ps for processes, free for memory, df for file systems, and ls for a saved file's details."
              ],
              "code": {
                "caption": "Inspect the four managers from a terminal (Linux/macOS; similar tools exist on Windows)",
                "code": "ps -ef             # list running processes (find the editor's process)\nfree -h            # show memory in use (macOS: vm_stat)\ndf -h              # show file systems and free space\nls -l notes.txt    # list the saved file's size and details"
              },
              "visual": {
                "type": "sort",
                "title": "Which manager handles it?",
                "hint": "Pick the OS manager for each action or command.",
                "prompt": "Sort each item into the right OS manager.",
                "categories": [
                  "Process",
                  "Memory",
                  "File",
                  "Device"
                ],
                "items": [
                  {
                    "text": "ps -ef lists running programs",
                    "category": 0,
                    "explain": "ps inspects processes under process management."
                  },
                  {
                    "text": "free -h shows RAM in use",
                    "category": 1,
                    "explain": "free reports memory usage under memory management."
                  },
                  {
                    "text": "df -h shows free disk space",
                    "category": 2,
                    "explain": "df inspects file systems and free space under file management."
                  },
                  {
                    "text": "ls -l notes.txt shows file details",
                    "category": 2,
                    "explain": "Listing a saved file's size and details is file management."
                  },
                  {
                    "text": "A keypress raises an interrupt",
                    "category": 3,
                    "explain": "The controller, interrupt, and driver belong to device management."
                  }
                ]
              }
            }
          ],
          "keyPoints": [
            "Opening an app creates a process that the OS tracks, schedules, and later cleans up.",
            "Unsaved edits live in the process's memory; saving writes them through the file system.",
            "File management organizes files, folders, permissions, and storage space.",
            "Device drivers and interrupts connect keyboard, display, and storage hardware to the right process.",
            "Closing an app releases CPU, memory, file handles, and device resources."
          ],
          "check": {
            "question": "You type a new sentence in a text editor but have not saved yet. Where do the unsaved characters live?",
            "options": [
              "In the saved file on disk",
              "In the editor process's memory (RAM)",
              "In the shell's command history",
              "In the computer's firmware"
            ],
            "answer": 1,
            "explain": "Typing changes the editor's working data in memory. Nothing is written to the file on disk until a save operation asks the file system to store it."
          }
        }
      ],
      "flashcards": [
        {
          "front": "What is an operating system?",
          "back": "System software that manages hardware and provides services to applications.",
          "hint": "System software, not an application."
        },
        {
          "front": "What are the three goals of an OS?",
          "back": "Execute user programs, make the computer convenient to use, and use hardware efficiently.",
          "hint": "Programs, convenience, efficiency."
        },
        {
          "front": "What is the kernel?",
          "back": "The core OS component that manages CPU, memory, and I/O devices and implements essential functions.",
          "hint": "The privileged core, not the interface."
        },
        {
          "front": "Compare monolithic and layered OS architecture.",
          "back": "Monolithic puts core services in kernel space (fast, tightly coupled); layered stacks components in independent layers (maintainable, but slower).",
          "hint": "One is fast and tightly coupled; the other is stacked and maintainable."
        },
        {
          "front": "What does the file system do?",
          "back": "Organizes and stores files and supports operations like reading, writing, and deleting.",
          "hint": "Think of the OS's filing clerk: folders, names, permissions."
        },
        {
          "front": "What is a system call?",
          "back": "A request made by a program to the kernel for a service such as process control, file operations, or communication.",
          "hint": "The gateway from a user program into the kernel."
        }
      ],
      "quiz": [
        {
          "q": "Which OS type guarantees predictable timing for critical tasks?",
          "options": [
            "Multiuser",
            "Real-time OS",
            "Distributed OS",
            "Network OS"
          ],
          "answer": 1,
          "explain": "An RTOS targets predictable timing with hard deadlines, so critical tasks finish on schedule."
        },
        {
          "q": "Which is an example of a distributed operating system?",
          "options": [
            "Amoeba",
            "Windows 11",
            "Android",
            "VxWorks"
          ],
          "answer": 0,
          "explain": "Amoeba was designed to make networked machines appear as one system. VxWorks is an RTOS and Android is a mobile OS."
        },
        {
          "q": "Which component acts as the user interface to the OS?",
          "options": [
            "Kernel",
            "Shell",
            "File system",
            "Device driver"
          ],
          "answer": 1,
          "explain": "The shell is the command-line or graphical interface to the system; the kernel does the privileged behind-the-scenes work."
        },
        {
          "q": "When a text editor is closed, what does the OS do?",
          "options": [
            "Deletes the saved file",
            "Releases the process's resources",
            "Reboots the kernel",
            "Moves the file to cache"
          ],
          "answer": 1,
          "explain": "Ended processes release the CPU, memory, file handles, and other resources they held. Saved files remain on disk."
        },
        {
          "q": "A program running in user mode needs to read a file from disk. How does it ask the kernel to perform the operation?",
          "options": [
            "By calling a function in its own code only",
            "By making a system call",
            "By sending a signal on the address bus",
            "By opening Task Manager"
          ],
          "answer": 1,
          "explain": "User programs cannot touch disk hardware directly. They request kernel services through system calls such as open() and read()."
        }
      ]
    },
    "midterm": null,
    "prefinals": null,
    "finals": null
  }
};
