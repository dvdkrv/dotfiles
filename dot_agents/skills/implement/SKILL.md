---
name: implement
description: Building a change in code. Use when the user asks to implement, build, add, fix or change something in a repository, including an approved design.
---

# Implement

1. **Test first.** Before editing any code, write the test for each behaviour, run it and watch it fail for the right reason; only then write the code. A test written in the same step as the code proves nothing: if that happened, stash the code, watch the test fail, then restore it.
2. **Break each guard on purpose.** Once the tests pass, disable each check you added (a condition, a limit, an error path) one at a time, run the tests and confirm one fails, then restore it. A guard no test catches gets a test.
3. **Every threshold is a config value.** Limits, counts, sizes, delays and timeouts are read from the project's settings, with the asked-for number as the default; never a constant in the code.
4. **Run only the targeted tests while working,** and the full suite once at the end. If the suite fails, check each failure against the base commit and report which ones you caused (fix those) and which were already there.
5. **Sign every commit** (`git commit -S`). If signing fails, stop and say so; never commit unsigned.
