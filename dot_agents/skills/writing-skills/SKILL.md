---
name: writing-skills
description: Writing or changing an agent skill (a SKILL.md). Use when the user asks to write, create, improve or fix a skill, or its description.
---

# Writing skills

A skill holds only what an agent gets wrong without it. Prove the failure before writing, and prove the fix after.

1. **Watch it fail first.** Before writing anything, run at least three representative tasks in a fresh non-interactive agent without the skill, on the models the user actually runs. In Pi: `pi -p --no-session --no-skills --model <model> "<task>"`, in a throwaway sandbox repo. For an existing skill, run them with its current version (`--skill <dir>`). Record what each run got wrong. If nothing fails, there is nothing to write: say so.
2. **Write only what fixes those failures,** about one line each. Leave out what the agents already did right.
3. **Description:** the job in a few words, then "Use when …" in the words the user would say. Never summarise the steps or the outcome; an agent that finds the steps in the description skips the body.
4. **Body:** a short list of steps, under 300 words. Facts that change with versions (commands, flags, version numbers, URLs) go in `references/*.md`, linked from the body.
5. **Prove it.** Re-run the same tasks with `--skill <dir>`; each recorded failure must be gone. Then run one nearby task where the skill should not fire and check that it neither loads nor changes the result.
6. **Report** each failure and the line that fixed it, the body's word count, and the runs.
