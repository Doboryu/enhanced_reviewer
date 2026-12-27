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
                "Six basic principles guide usable design: consistency (same actions and visuals behave the same way), feedback (the system tells users what happened), simplicity (essential functions are easy to find and clutter is removed), visibility (options and status are visible when needed), error prevention (constraints and confirmations stop mistakes, and recovery is possible), and accessibility (contrast, keyboard use, clear labels, and assistive technology support)."
              ],
              "visual": {
                "type": "cards",
                "title": "Six basic HCI principles",
                "hint": "Click a card to flip it and check the principle.",
                "cards": [
                  { "front": "Consistency", "back": "Same actions and visuals behave the same way throughout." },
                  { "front": "Feedback", "back": "The system tells users what happened or what is going on." },
                  { "front": "Simplicity", "back": "Essential functions are easy to find and clutter is removed." },
                  { "front": "Visibility", "back": "Options and status are visible when users need them." },
                  { "front": "Error prevention", "back": "Constraints and confirmations stop mistakes, and recovery is possible." },
                  { "front": "Accessibility", "back": "Contrast, keyboard use, clear labels, and support for assistive technology." }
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
                "Perception shapes how users interpret interfaces, and good layout works with how the eye naturally groups things. Gestalt principles explain that grouping: proximity (close elements group together), similarity (alike color, shape, or size groups elements), closure (the mind completes missing shapes), continuity (the eye follows smooth lines and paths), and figure-ground (the mind separates a focal figure from its background)."
              ],
              "visual": {
                "type": "cards",
                "title": "Five Gestalt principles",
                "hint": "Click a card to flip it and reveal the grouping rule.",
                "cards": [
                  { "front": "Proximity", "back": "Elements placed close together are perceived as one group." },
                  { "front": "Similarity", "back": "Elements sharing color, shape, or size are perceived as alike and grouped." },
                  { "front": "Closure", "back": "The mind completes missing shapes to see a whole form." },
                  { "front": "Continuity", "back": "The eye follows smooth lines, curves, and paths." },
                  { "front": "Figure-ground", "back": "The mind separates a focal figure from its background." }
                ]
              }
            },
            {
              "title": "Typography: legible and readable",
              "body": [
                "Typography must be both legible (letters are easy to tell apart) and readable (text is comfortable to read over time). Choose a font that fits the content and context, use size and weight to build a clear hierarchy for headings, subheadings, and body text, give lines room through leading (line spacing) and sensible line length, and align text deliberately rather than mixing alignments."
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
                "Color theory uses hue (the color family, such as red or blue), saturation (how vivid or muted it is), and value (how light or dark it is). Complementary schemes pair opposite colors for strong contrast and emphasis; analogous schemes use neighboring colors for harmony and cohesion; triadic schemes balance three evenly spaced colors for lively variety.",
                "Color must also be accessible: keep enough contrast for text and never rely on color alone to carry meaning — red and green need labels or icons too."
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
                  { "text": "Red and green — opposite on the color wheel", "category": 0, "explain": "Opposite hues give strong contrast and emphasis." },
                  { "text": "Blue and orange on a primary button", "category": 0, "explain": "Complementary colors sit opposite, so the button stands out." },
                  { "text": "Blue, blue-green, and green — neighbors on the wheel", "category": 1, "explain": "Neighboring hues create harmony and cohesion." },
                  { "text": "Yellow, yellow-orange, and orange in a warm banner", "category": 1, "explain": "Analogous schemes stay within neighboring colors." },
                  { "text": "Red, yellow, and blue — evenly spaced around the wheel", "category": 2, "explain": "Three evenly spaced hues balance variety and liveliness." },
                  { "text": "Purple, green, and orange in a playful poster", "category": 2, "explain": "Triadic schemes use three evenly spaced colors." }
                ]
              }
            },
            {
              "title": "Graphic design, media & information visualization",
              "body": [
                "Graphic design principles organize a composition: balance (visual weight across the page), contrast (clear differences in size, color, weight), emphasis (what draws attention first), movement (the path the eye follows), pattern (repeated motifs), rhythm (regular spacing), and unity (parts feel like a coherent whole).",
                "Displays differ by resolution, color gamut, and refresh rate; paper by size, weight, and texture — so screen designs may need print adjustments. Information visualization uses charts, heatmaps, infographics, and interactive visuals; keep it clear, relevant, and accessible with labels, legends, readable type, and color-blind-friendly choices."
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
                "Human–device interaction focuses on usability, safety, and satisfaction. Ergonomics aligns devices with human physical and cognitive capabilities so work causes less strain, fatigue, and repetitive strain injuries (RSIs) — injuries from repeated motion, awkward posture, or sustained force.",
                "Key ergonomic considerations are comfort, accessibility (universal design — usable by as many people as possible without special adaptation), efficiency, and safety. Innovations include adjustable keyboard angles, contoured mice, and anti-glare responsive displays, alongside good posture, properly placed controls, and regular breaks."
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
                "Common input devices include keyboards (split and ergonomic designs with adjustable angles), mice (vertical and contoured designs that keep the wrist in a more neutral posture and reduce strain), touchscreens, styluses, voice recognition, and gesture-based input.",
                "Each has trade-offs: touch and stylus input suit direct manipulation, voice suits hands-free or dictation tasks but is poor for private or precise editing, and keyboards remain efficient for text-heavy work."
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
                  { "text": "Typing a long report on a split ergonomic keyboard", "category": 0, "explain": "Keyboards remain efficient for text-heavy work; split designs and adjustable angles reduce strain." },
                  { "text": "Pointing with a vertical mouse that keeps the wrist neutral", "category": 1, "explain": "Vertical and contoured mice reduce wrist strain during pointing tasks." },
                  { "text": "Tapping and pinching a map on a phone screen", "category": 2, "explain": "Touchscreens suit direct manipulation of on-screen content." },
                  { "text": "Sketching and annotating a diagram with a stylus", "category": 2, "explain": "Stylus input suits direct manipulation such as drawing and handwriting." },
                  { "text": "Dictating notes while walking hands-free", "category": 3, "explain": "Voice suits hands-free or dictation tasks, but is poor for private or precise editing." },
                  { "text": "Waving a hand to flip slides from across the room", "category": 3, "explain": "Gesture input handles hands-free control at a distance." }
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
                  { "label": "Motion tracking", "meta": "tracking", "detail": "Tracking follows the user's head and hands as they move." },
                  { "label": "Headset & spatial audio", "meta": "output", "detail": "The headset displays the 3D environment and spatial audio places sound around the user." },
                  { "label": "Immersion", "meta": "experience", "detail": "Together these create a sense of being inside a computer-generated 3D environment." },
                  { "label": "Applications", "meta": "use", "detail": "Healthcare, education, gaming, training, and design prototyping." }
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
                "Cognitive models predict how people perform tasks so designers can compare interfaces before building them. GOMS breaks expert task performance into four parts: Goals (what the user intends to achieve), Operators (basic actions such as pressing a key or moving a mouse), Methods (sequences of steps that achieve a goal), and Selection rules (how the user chooses among competing methods)."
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
                "Hypothesis testing checks whether differences in user behavior are real or due to chance. The null hypothesis (H0) assumes no difference; the alternative (H1) assumes one exists. A p-value is how likely the observed data (or more extreme data) would be if H0 were true — not the probability that H0 is true. Below 0.05 is commonly called statistically significant, a convention rather than proof.",
                "Confidence intervals show the likely range of the true effect: narrow means precise; including zero means uncertain. Report intervals and effect sizes with p-values."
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
