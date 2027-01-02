/* ============================================================
   SUBJECT — Human–Computer Interaction (UI / UX)
   Lecture-only (LEC). Prelim populated from source material; other terms are null (blank).
   ============================================================ */

export const hci = {
  "id": "hci",
  "name": "Human–Computer Interaction",
  "track": "UI / UX",
  "code": "IT 210",
  "format": "LEC",
  "desc": "Design interfaces people can use — HCI principles, perception, ergonomics, cognition, and evaluation.",
  "terms": {
    "prelim": {
      "lessons": [
        {
          "title": "Introduction to HCI & UI/UX",
          "mins": 12,
          "objectives": [
            "Define HCI and name its three components: the human, the computer, and the interaction.",
            "Distinguish UI from UX using concrete examples of interface features and experience outcomes.",
            "Apply the six basic HCI principles to identify what is good or poor about a given interface."
          ],
          "topics": [
            {
              "title": "What is HCI?",
              "body": [
                "Human–Computer Interaction (HCI) studies how people interact with computers, devices, and digital systems. Its goal is technology that is useful, usable, accessible, efficient, and satisfying — so people can reach their goals with minimum frustration and effort.",
                "HCI has three components: the human (abilities, goals, needs), the computer (hardware, software, interface), and the interaction (actions plus feedback)."
              ],
              "visual": {
                "type": "cards",
                "title": "Three components of HCI",
                "hint": "Click a card to flip it and check the definition.",
                "cards": [
                  { "front": "Human", "back": "The person in the loop — their abilities, goals, and needs." },
                  { "front": "Computer", "back": "The hardware, software, and interface that responds to the user." },
                  { "front": "Interaction", "back": "The exchange between them: user actions plus system feedback." },
                  { "front": "Goal of HCI", "back": "Technology that is useful, usable, accessible, efficient, and satisfying." }
                ]
              }
            },
            {
              "title": "The interaction loop",
              "body": [
                "The interaction loop runs: goal → action → system processing → feedback → evaluation. For example, a user wants to send a message (goal), clicks Send (action), the app processes it, a confirmation appears (feedback), and the user checks that it was sent (evaluation).",
                "Designers call the gap between intention and action the gulf of execution, and the gap between system output and understanding the gulf of evaluation."
              ],
              "visual": {
                "type": "flow",
                "title": "The interaction loop",
                "hint": "Click a stage to follow the messaging example.",
                "steps": [
                  { "label": "Goal", "meta": "intention", "detail": "The user wants to send a message." },
                  { "label": "Action", "meta": "execution", "detail": "The user clicks Send. The gap between intention and action is the gulf of execution." },
                  { "label": "Processing", "meta": "system", "detail": "The app processes the request and updates its state." },
                  { "label": "Feedback", "meta": "output", "detail": "A confirmation appears on screen to show the message was sent." },
                  { "label": "Evaluation", "meta": "compare", "detail": "The user checks that it was sent. The gap between output and understanding is the gulf of evaluation." }
                ]
              }
            },
            {
              "title": "UI vs UX",
              "body": [
                "UI is the surface a person sees and touches — buttons, icons, colors, typography, layout. UX is the whole experience: clarity, efficiency, accessibility, and satisfaction across the entire journey, not just one screen.",
                "A checkout button can have a clean UI yet a poor UX if the flow takes too many steps or hides costs until the end."
              ],
              "visual": {
                "type": "compare",
                "title": "UI vs UX",
                "hint": "Click a side to focus it, then compare the two.",
                "left": {
                  "title": "UI — the interface",
                  "tagline": "What a person sees and touches",
                  "points": [
                    "The visual and interactive surface",
                    "Buttons, icons, colors, typography, layout",
                    "One screen at a time"
                  ]
                },
                "right": {
                  "title": "UX — the experience",
                  "tagline": "The whole journey, end to end",
                  "points": [
                    "Clarity, efficiency, accessibility, satisfaction",
                    "Spans every step of the journey",
                    "Can still fail when the flow takes too many steps or hides costs"
                  ]
                },
                "note": "A checkout button can look clean (good UI) while the checkout flow remains slow or confusing (poor UX)."
              }
            },
            {
              "title": "Six principles of usable design",
              "body": [
                "Usable interfaces follow six core principles: consistency (controls behave predictably), feedback (the system confirms what happened), simplicity (keep essentials clear, cut clutter), and visibility (show options and status when needed).",
                "Two more protect users: error prevention (constraints, confirmations, and recovery) and accessibility (contrast, keyboard support, clear labels, and assistive technology)."
              ],
              "visual": {
                "type": "cards",
                "title": "Six basic HCI principles",
                "hint": "Click a card to flip it and check the principle.",
                "cards": [
                  { "front": "Consistency", "back": "Same actions and visuals behave the same way throughout — e.g. Save always uses the same button style and position." },
                  { "front": "Feedback", "back": "The system tells users what happened — e.g. a spinner turns into an \"Order placed\" message." },
                  { "front": "Simplicity", "back": "Essential functions are easy to find and clutter is removed — e.g. hiding rare settings behind an Advanced tab." },
                  { "front": "Visibility", "back": "Options and status are visible when needed — e.g. showing unread counts or an active mute badge." },
                  { "front": "Error prevention", "back": "Constraints and confirmations stop mistakes and allow recovery — e.g. asking before deleting a file or offering Undo." },
                  { "front": "Accessibility", "back": "Contrast, keyboard navigation, clear labels, and assistive technology support let everyone use the product." }
                ]
              }
            }
          ],
          "keyPoints": [
            "HCI is the study of how people interact with computers; its goal is useful, usable, accessible, efficient, and satisfying technology.",
            "Its three components are the human, the computer, and the interaction; the interaction loop is goal → action → processing → feedback → evaluation.",
            "UI is the visual and interactive surface; UX is the entire experience and journey.",
            "The six principles are consistency, feedback, simplicity, visibility, error prevention, and accessibility.",
            "Poor interfaces crowd users with hidden functions, inconsistent controls, tiny text, and unhelpful errors."
          ],
          "check": {
            "question": "A checkout button briefly turns into a spinner, then shows the message \"Order placed.\" Which HCI principle does this best demonstrate?",
            "options": [
              "Consistency",
              "Feedback",
              "Accessibility",
              "Simplicity"
            ],
            "answer": 1,
            "explain": "Feedback communicates the system's status and result so the user knows the action was processed."
          }
        },
        {
          "title": "Perception, Presentation & Layout",
          "mins": 13,
          "objectives": [
            "Explain how the five Gestalt principles (proximity, similarity, closure, continuity, figure-ground) shape visual grouping.",
            "Apply typography and color theory — hue, saturation, value, and complementary, analogous, and triadic schemes — to layout decisions.",
            "Evaluate an interface or data visualization for graphic design balance and for clarity, relevance, and accessibility."
          ],
          "topics": [
            {
              "title": "Gestalt principles of grouping",
              "body": [
                "Good layouts work with how the human eye naturally groups visual elements. Gestalt psychology explains five rules behind that automatic grouping.",
                "Proximity groups nearby items; similarity groups matching color, shape, or size; closure fills missing edges; continuity follows smooth paths; and figure-ground separates focus from backdrop."
              ],
              "visual": {
                "type": "cards",
                "title": "Five Gestalt principles",
                "hint": "Click a card to flip it and reveal the grouping rule.",
                "cards": [
                  { "front": "Proximity", "back": "Close elements read as one group — e.g. a label placed tightly above its input field." },
                  { "front": "Similarity", "back": "Elements sharing color, shape, or size feel related — e.g. all primary actions sharing one button style." },
                  { "front": "Closure", "back": "The mind completes missing edges into a whole shape — e.g. minimal outline icons or logos." },
                  { "front": "Continuity", "back": "The eye follows smooth lines and curves — e.g. an aligned navigation bar or timeline." },
                  { "front": "Figure-ground", "back": "The mind separates a focal object from its background — e.g. a dialog card over a dimmed backdrop." }
                ]
              }
            },
            {
              "title": "Typography: legible and readable",
              "body": [
                "Typography must be both legible (individual letters are easy to tell apart) and readable (blocks of text stay comfortable over time).",
                "Pick fonts suited to the context, build clear hierarchy with size and weight, set generous leading (line spacing) and sensible line length, and keep alignment deliberate."
              ],
              "visual": {
                "type": "layers",
                "title": "Typographic hierarchy",
                "hint": "Click a level to see its role in the hierarchy.",
                "layers": [
                  { "label": "Heading / title", "meta": "largest · heaviest", "detail": "Carries the page's main message and sets the first level of hierarchy." },
                  { "label": "Subheading", "meta": "medium size · bold", "detail": "Splits content into scannable sections beneath the heading." },
                  { "label": "Body text", "meta": "comfortable leading · sensible line length", "detail": "Carries the main reading; leading and line length keep it comfortable over time." },
                  { "label": "Caption / hint", "meta": "smallest · supporting", "detail": "Adds context without competing with the heading and body text." }
                ]
              }
            },
            {
              "title": "Color theory and accessible color",
              "body": [
                "Color has three properties: hue (color family), saturation (vividness), and value (lightness or darkness). Complementary pairs use opposite hues for contrast; analogous schemes use neighboring hues for harmony; triadic schemes balance three evenly spaced hues.",
                "Keep text contrast high and never rely on color alone — pair red or green states with labels or icons."
              ],
              "visual": {
                "type": "sort",
                "title": "Color scheme sorter",
                "hint": "Pick the bucket for each palette; a wrong pick lets you retry.",
                "prompt": "Sort each palette into its color scheme.",
                "categories": [
                  "Complementary",
                  "Analogous",
                  "Triadic"
                ],
                "items": [
                  { "text": "Red error badge paired with a green success badge", "category": 0, "explain": "Red and green sit opposite on the color wheel, giving strong complementary contrast." },
                  { "text": "Blue background with a bright orange primary button", "category": 0, "explain": "Blue and orange are opposite hues (complementary), making the button stand out." },
                  { "text": "Blue, blue-green, and green dashboard accents", "category": 1, "explain": "Neighboring hues on the color wheel form an analogous scheme for calm cohesion." },
                  { "text": "Yellow, yellow-orange, and orange in a warm banner", "category": 1, "explain": "Adjacent warm hues stay within an analogous range." },
                  { "text": "Red, yellow, and blue three-color brand palette", "category": 2, "explain": "Three evenly spaced hues around the wheel create a balanced triadic palette." },
                  { "text": "Purple, green, and orange in a playful poster", "category": 2, "explain": "Purple, green, and orange sit evenly spaced around the wheel — a triadic scheme." }
                ]
              }
            },
            {
              "title": "Graphic design, media & information visualization",
              "body": [
                "Seven graphic design principles organize a layout: balance, contrast, emphasis, movement, pattern, rhythm, and unity — guiding how visual weight and eye flow hold together.",
                "Respect the medium: screens vary by resolution, color gamut, and refresh rate, while paper varies by size, weight, and texture. Keep charts, heatmaps, and infographics clear, relevant, and accessible with labels, legends, and color-blind-safe palettes."
              ],
              "visual": {
                "type": "compare",
                "title": "Display vs paper",
                "hint": "Click a medium to focus it and compare its properties.",
                "left": {
                  "title": "Display (screen)",
                  "tagline": "Defined by resolution, color gamut, refresh rate",
                  "points": [
                    "Resolution — pixel detail and sharpness",
                    "Color gamut — the range of colors it can show",
                    "Refresh rate — how often the image redraws"
                  ]
                },
                "right": {
                  "title": "Paper (print)",
                  "tagline": "Defined by size, weight, texture",
                  "points": [
                    "Size — page and trim dimensions",
                    "Weight — thickness and sturdiness of the sheet",
                    "Texture — surface feel and how ink sits on it"
                  ]
                },
                "note": "A design that works on screen may need adjustment in print; information visualization should stay clear, relevant, and accessible."
              }
            }
          ],
          "keyPoints": [
            "The five Gestalt principles are proximity, similarity, closure, continuity, and figure-ground.",
            "Good typography builds hierarchy with font choice, size, weight, leading, alignment, and deliberate line length.",
            "Hue, saturation, and value define color; complementary, analogous, and triadic schemes guide palettes.",
            "Graphic design principles are balance, contrast, emphasis, movement, pattern, rhythm, and unity.",
            "Visualizations must be clear, relevant, and accessible — and designs must respect the display or paper medium."
          ],
          "check": {
            "question": "Which color scheme pairs colors opposite each other on the color wheel for strong contrast?",
            "options": [
              "Analogous",
              "Complementary",
              "Triadic",
              "Monochromatic"
            ],
            "answer": 1,
            "explain": "Complementary colors sit opposite on the color wheel, creating high contrast and emphasis; analogous uses neighboring colors."
          }
        },
        {
          "title": "Human Body, Ergonomics & VR",
          "mins": 12,
          "objectives": [
            "Explain how ergonomics reduces strain, fatigue, and repetitive strain injuries (RSIs) during human–device interaction.",
            "Compare common input devices — keyboards, mice, touchscreens, styluses, voice, and gesture — on comfort, accessibility, efficiency, and safety.",
            "Describe the input, output, and tracking components of VR systems and two ergonomic challenges they pose."
          ],
          "topics": [
            {
              "title": "Ergonomics and repetitive strain",
              "body": [
                "Ergonomics aligns devices with human physical and cognitive limits to reduce strain, fatigue, and repetitive strain injuries (RSIs) from repeated motion, awkward posture, or sustained force.",
                "Its four pillars are comfort, accessibility (universal design for everyone without special adaptation), efficiency, and safety — supported by ergonomic keyboards, contoured mice, anti-glare displays, good posture, and regular breaks."
              ],
              "visual": {
                "type": "layers",
                "title": "Ergonomic considerations",
                "hint": "Click a consideration to see what it covers.",
                "layers": [
                  { "label": "Comfort", "meta": "less strain & fatigue", "detail": "Adjustable keyboard angles, contoured mice, anti-glare displays, good posture, and breaks keep work comfortable." },
                  { "label": "Accessibility", "meta": "universal design", "detail": "Usable by as many people as possible without special adaptation." },
                  { "label": "Efficiency", "meta": "smooth work", "detail": "Properly placed controls and well-fitted devices support efficient, productive work." },
                  { "label": "Safety", "meta": "injury prevention", "detail": "Reduce repetitive strain injuries caused by repeated motion, awkward posture, or sustained force." }
                ]
              }
            },
            {
              "title": "Input devices and their trade-offs",
              "body": [
                "Common input devices include ergonomic split keyboards, vertical or contoured mice that keep the wrist neutral, touchscreens, styluses, voice recognition, and gesture controls.",
                "Each fits different tasks: keyboards excel at heavy text entry, touch and styluses suit direct manipulation, and voice works hands-free but struggles with privacy or fine editing."
              ],
              "visual": {
                "type": "sort",
                "title": "Match the device to the task",
                "hint": "Pick the best-fit input category for each task.",
                "prompt": "Sort each task into its best-fit input device.",
                "categories": [
                  "Keyboard",
                  "Mouse",
                  "Touch & stylus",
                  "Voice & gesture"
                ],
                "items": [
                  { "text": "Typing a long report quickly with reduced hand strain", "category": 0, "explain": "Keyboards remain most efficient for text-heavy work; split angles reduce strain." },
                  { "text": "Precise cursor pointing while keeping the wrist in a neutral posture", "category": 1, "explain": "Vertical and contoured mice reduce wrist strain during extended pointing." },
                  { "text": "Pinching and zooming a map directly on a phone screen", "category": 2, "explain": "Touchscreens suit direct manipulation of on-screen content." },
                  { "text": "Freehand sketching and annotating a diagram directly on screen", "category": 2, "explain": "Stylus input excels at direct manipulation such as drawing and handwriting." },
                  { "text": "Dictating quick notes while walking hands-free", "category": 3, "explain": "Voice suits hands-free dictation, though it is weak for private or precise edits." },
                  { "text": "Waving a hand to flip presentation slides from across the room", "category": 3, "explain": "Gesture input handles hands-free control at a distance." }
                ]
              }
            },
            {
              "title": "Virtual Reality systems",
              "body": [
                "Virtual Reality (VR) uses computer-generated 3D environments to create a sense of immersion. Systems combine input devices (controllers, gloves, trackers), output devices (headsets and spatial audio), and motion tracking that follows the user's head and hands. Applications span healthcare, education, gaming, training, and design prototyping."
              ],
              "visual": {
                "type": "flow",
                "title": "How a VR system works",
                "hint": "Click a stage to see its role in the VR system.",
                "steps": [
                  { "label": "Input devices", "meta": "input", "detail": "Controllers, gloves, and trackers capture the user's commands and hand movement." },
                  { "label": "Motion tracking", "meta": "tracking", "detail": "Tracking follows the user's head and hands in real time as they move." },
                  { "label": "Headset & spatial audio", "meta": "output", "detail": "The headset renders the 3D scene while spatial audio places sound around the user." },
                  { "label": "Immersion", "meta": "experience", "detail": "Together these create presence inside a computer-generated 3D environment." },
                  { "label": "Continuous loop", "meta": "in practice", "detail": "The user reacts and moves again — powering training, healthcare, education, gaming, and prototyping." }
                ]
              }
            },
            {
              "title": "VR ergonomic challenges and inclusive fit",
              "body": [
                "VR brings ergonomic challenges: headsets add weight on the head and can be uncomfortable over long sessions, mismatches between visual motion and the body's balance senses can cause motion sickness (cybersickness), and eye strain can follow prolonged close-range viewing.",
                "Inclusive fit — adjustable straps and lens spacing, support for glasses, seated play modes, and breaks — helps more users participate safely."
              ],
              "visual": {
                "type": "compare",
                "title": "VR challenges vs inclusive fit",
                "hint": "Click a side to focus on challenges or design responses.",
                "left": {
                  "title": "Ergonomic challenges",
                  "tagline": "What makes VR hard on the body",
                  "points": [
                    "Headset weight and discomfort over long sessions",
                    "Motion sickness (cybersickness) when visual motion conflicts with balance senses",
                    "Eye strain from prolonged close-range viewing"
                  ]
                },
                "right": {
                  "title": "Inclusive fit",
                  "tagline": "Design choices that help more users",
                  "points": [
                    "Adjustable straps and lens spacing",
                    "Support for glasses and seated play modes",
                    "Regular breaks during sessions"
                  ]
                },
                "note": "Weigh immersion against comfort and safety so more users can take part in VR."
              }
            }
          ],
          "keyPoints": [
            "Ergonomics fits devices to human capabilities to reduce strain, fatigue, and RSIs.",
            "Input devices such as ergonomic keyboards, vertical mice, touchscreens, styluses, voice, and gesture each have trade-offs.",
            "Key considerations are comfort, accessibility (universal design), efficiency, and safety.",
            "VR combines input devices (controllers, gloves, trackers), output devices (headsets, spatial audio), and motion tracking.",
            "VR applications include healthcare, education, gaming, training, and design prototyping — with challenges in comfort, motion sickness, and inclusive fit."
          ],
          "check": {
            "question": "Which design change best addresses wrist strain from long mouse use?",
            "options": [
              "Make the mouse buttons harder to press",
              "Use a vertical or contoured mouse that keeps the wrist in a more neutral posture",
              "Move the mouse farther away from the keyboard",
              "Increase the screen brightness"
            ],
            "answer": 1,
            "explain": "Vertical and contoured mice keep the wrist in a more neutral handshake-like posture, reducing strain compared with a flat mouse."
          }
        },
        {
          "title": "Low-Level Cognition & Evaluation",
          "mins": 13,
          "objectives": [
            "Describe GOMS (goals, operators, methods, selection rules) and explain how Keystroke-Level Modeling (KLM) predicts task time from low-level actions.",
            "Explain why multitasking is really task switching, and how switching costs raise errors and reduce efficiency.",
            "Interpret a p-value and confidence interval when comparing user behavior between interface designs."
          ],
          "topics": [
            {
              "title": "GOMS: modeling expert tasks",
              "body": [
                "Cognitive models let designers compare interfaces before building them. GOMS models skilled performance using four pieces.",
                "Goals state what the user wants, Operators are basic actions (key presses, clicks), Methods are step sequences that reach a goal, and Selection rules choose among competing methods."
              ],
              "visual": {
                "type": "cards",
                "title": "The four parts of GOMS",
                "hint": "Click a card to flip it and see an example.",
                "cards": [
                  { "front": "Goals", "back": "What the user intends to achieve — for example, enter a phone number." },
                  { "front": "Operators", "back": "Basic actions such as pressing a key, moving a mouse, or clicking." },
                  { "front": "Methods", "back": "Sequences of operators that achieve a goal — for example, click the field, then type." },
                  { "front": "Selection rules", "back": "How the user picks among competing methods — for example, use a shortcut if it is remembered." }
                ]
              }
            },
            {
              "title": "Keystroke-Level Modeling (KLM)",
              "body": [
                "Keystroke-Level Modeling (KLM), a GOMS method, predicts how long a task takes by breaking it into low-level actions — keystrokes, pointing, clicking, and mental preparation — and adding up the time each action requires.",
                "For example, designers can compare typing a value versus clicking through a menu by estimating the keystrokes, pointing movements, and mental pauses each requires."
              ],
              "visual": {
                "type": "trace",
                "title": "KLM task-time estimate",
                "hint": "Step through the actions to watch the estimated time add up.",
                "caption": "Trace a KLM estimate: typing a 4-digit value (typical KLM times: M ≈ 1.35 s, P ≈ 1.1 s, K ≈ 0.2 s)",
                "columns": [
                  "Action",
                  "Cumulative time"
                ],
                "rows": [
                  { "line": "M — mentally prepare the step", "values": { "Action": "Mental preparation (M)", "Cumulative time": "≈ 1.35 s" }, "note": "KLM charges about 1.35 s for mentally preparing the action." },
                  { "line": "P — point to the text field", "values": { "Action": "M + pointing (P)", "Cumulative time": "≈ 2.45 s" }, "note": "Pointing adds about 1.1 s: 1.35 + 1.1 = 2.45 s." },
                  { "line": "K — type 1234 (4 keystrokes)", "values": { "Action": "M + P + 4 keystrokes (K)", "Cumulative time": "≈ 3.25 s" }, "note": "Each keystroke adds about 0.2 s, so 4 × 0.2 = 0.8 s: 2.45 + 0.8 = 3.25 s." },
                  { "line": "Compare: click through a menu instead", "values": { "Action": "More pointing + clicking", "Cumulative time": "higher estimate" }, "note": "Each extra menu step adds pointing, clicking, and mental preparation time, so typing a known value is often faster." }
                ]
              }
            },
            {
              "title": "Task switching, not multitasking",
              "body": [
                "People cannot truly multitask; they switch focus between tasks, paying a switching cost — the time and attention needed to disengage, reload the context, and resume. Frequent switching increases errors and reduces efficiency.",
                "Interfaces that force repeated switching between typing and pointing (keyboard to mouse and back) can hurt productivity, so good design reduces mode changes and preserves context."
              ],
              "visual": {
                "type": "flow",
                "title": "The cost of a task switch",
                "hint": "Click a step to see what the switch costs.",
                "steps": [
                  { "label": "Focus on task A", "meta": "before", "detail": "Attention is fully on the first task." },
                  { "label": "Switch", "meta": "trigger", "detail": "A notification or a forced mode change pulls attention away from task A." },
                  { "label": "Disengage & reload", "meta": "switching cost", "detail": "Time and attention go to disengaging from task A and reloading the context of task B." },
                  { "label": "Resume task B", "meta": "slower · more errors", "detail": "Work resumes with lost momentum, increasing errors and reducing efficiency." }
                ]
              }
            },
            {
              "title": "Hypothesis testing & confidence intervals",
              "body": [
                "Hypothesis testing checks whether user behavior differences are real or chance: H0 assumes no difference, while H1 assumes one exists. A p-value is how likely data this extreme is if H0 were true — never the probability that H0 is true; p < 0.05 is a common threshold, not proof.",
                "Confidence intervals show the plausible range of the true effect: narrow means precise; including zero means uncertain. Always pair p-values with intervals and effect sizes."
              ],
              "visual": {
                "type": "order",
                "title": "Steps of a hypothesis test",
                "hint": "Put the steps of a hypothesis test in order.",
                "prompt": "Put the steps in order.",
                "steps": [
                  "State the null hypothesis (H0: no difference) and the alternative (H1: a difference exists)",
                  "Run the usability test and collect behavior data for both designs",
                  "Compute the p-value — how likely this data (or more extreme) is if H0 were true",
                  "Compare p with 0.05; below it is commonly treated as statistically significant",
                  "Check the confidence interval and effect size for practical importance"
                ]
              }
            }
          ],
          "keyPoints": [
            "GOMS stands for Goals, Operators, Methods, and Selection rules.",
            "KLM (under GOMS) predicts task time by summing low-level actions such as keystrokes, pointing, and clicking.",
            "Multitasking is task switching; switching costs increase errors and reduce efficiency.",
            "H0 assumes no difference; H1 assumes a difference exists; p < 0.05 is a common significance threshold.",
            "A p-value is not the probability that H0 is true; confidence intervals show the plausible range of the true effect."
          ],
          "check": {
            "question": "A usability study comparing two checkouts reports p = 0.03. Which statement is correct?",
            "options": [
              "There is a 3% chance that the null hypothesis is true.",
              "Assuming no real difference (H0), data this extreme or more extreme would occur about 3% of the time, so the result is commonly called statistically significant.",
              "The new checkout is guaranteed to be better for every user.",
              "The confidence interval must contain zero."
            ],
            "answer": 1,
            "explain": "A p-value is the probability of the observed (or more extreme) data assuming H0 is true — not the probability that H0 is true. Below 0.05 is commonly called statistically significant, but practical importance also depends on effect size and the confidence interval."
          }
        }
      ],
      "flashcards": [
        {
          "front": "What are the three components of HCI?",
          "back": "The human, the computer, and the interaction between them.",
          "hint": "Think of people, machines, and the loop that connects them."
        },
        {
          "front": "How do UI and UX differ?",
          "back": "UI is the appearance and interactive controls; UX is the whole experience and journey.",
          "hint": "One is what you see and touch; the other is how the whole journey feels."
        },
        {
          "front": "Name the five Gestalt principles covered.",
          "back": "Proximity, similarity, closure, continuity, and figure-ground.",
          "hint": "Grouping by nearness, likeness, smooth paths, completed shapes, and focus versus background."
        },
        {
          "front": "What does KLM stand for?",
          "back": "Keystroke-Level Model (under GOMS) — predicts task time from low-level actions.",
          "hint": "It is a GOMS method built on individual actions like keystrokes and clicks."
        },
        {
          "front": "What does a p-value below 0.05 suggest?",
          "back": "The result is commonly considered statistically significant — data this extreme would be unlikely if the null hypothesis (no difference) were true.",
          "hint": "It measures how surprising the data would be if there were no real effect."
        },
        {
          "front": "Name the six basic HCI principles.",
          "back": "Consistency, feedback, simplicity, visibility, error prevention, and accessibility.",
          "hint": "Think about how an interface behaves, what it shows, and who can use it."
        },
        {
          "front": "What is the main goal of ergonomics in HCI?",
          "back": "Align devices with human physical and cognitive limits to boost comfort, safety, and efficiency while preventing RSIs.",
          "hint": "Think of posture, wrist strain, and repetitive strain injuries."
        },
        {
          "front": "Why does \"multitasking\" hurt interface efficiency?",
          "back": "People actually switch tasks rather than multitasking, paying a switching cost to disengage and reload context — which slows work and raises errors.",
          "hint": "Think about what happens when you jump back and forth between modes or notifications."
        }
      ],
      "quiz": [
        {
          "q": "Which is a UX question rather than a UI question?",
          "options": [
            "What color is the button?",
            "How quickly can a user complete checkout?",
            "How large is the heading?",
            "Where is the logo placed?"
          ],
          "answer": 1,
          "explain": "UX concerns the overall experience and effort of completing a task, while UI concerns visual and interactive surface details."
        },
        {
          "q": "Elements placed close together are perceived as a group. Which Gestalt principle is this?",
          "options": [
            "Closure",
            "Proximity",
            "Continuity",
            "Similarity"
          ],
          "answer": 1,
          "explain": "Proximity groups elements that sit near each other."
        },
        {
          "q": "A banking app asks \"Delete this payee?\" before removing a saved recipient. Which HCI principle does this best illustrate?",
          "options": [
            "Consistency",
            "Visibility",
            "Error prevention",
            "Accessibility"
          ],
          "answer": 2,
          "explain": "A confirmation before a destructive action prevents accidental errors and gives the user a chance to recover."
        },
        {
          "q": "Which is a key ergonomic goal?",
          "options": [
            "Increase screen brightness",
            "Reduce repetitive strain injuries",
            "Add more menu items",
            "Use smaller text"
          ],
          "answer": 1,
          "explain": "Ergonomics aims to reduce strain and injury while improving comfort and efficiency."
        },
        {
          "q": "A study reports p = 0.02 when comparing a new layout with the old one. What is the best interpretation?",
          "options": [
            "There is a 2% chance the null hypothesis is true.",
            "The result is commonly considered statistically significant because data this extreme is unlikely if H0 were true.",
            "The new layout improves every user's performance.",
            "The confidence interval must be wider than 0.02."
          ],
          "answer": 1,
          "explain": "The p-value is the probability of getting data this extreme or more extreme assuming H0 (no difference) is true — not the probability that H0 is true. Below 0.05 is a common significance threshold, and practical importance should also consider effect size and confidence intervals."
        }
      ]
    },
    "midterm": null,
    "prefinals": null,
    "finals": null
  }
};
