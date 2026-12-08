---
name: design
description: Designing a change before building it. Use when the user asks to design, plan, think through or brainstorm a feature or change, or says "let's design".
---

# Design

1. **Look the facts up yourself:** the code, the docs, the web, a quick experiment. Never ask the user, or state as fact, something you could check; if you cannot check it, label it unverified.
2. **Weigh the alternatives, including the cheaper one:** doing less, the standard library, the existing tool, or not doing it at all. Give it a fair test, a prototype or a measurement, rather than dismissing it in a line.
3. **Write the design file** at `~/designs/<repo>/<YYYY-MM-DD>-<topic>.md` (`<repo>` is the repository folder name). It never goes in the repository and is never committed. It holds the goal, the decisions made so far, the alternatives with what the test showed, and the open decisions. Update it as each decision lands.
4. **Put only decisions to the user, one per message:** the question, two to four options with their trade-offs, and your recommendation first. Then stop and wait for the answer before raising the next decision.
5. **Get approval of the whole design file before any code.** Until then, write nothing in the repository.
