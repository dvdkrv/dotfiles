---
name: open-pr
description: Opening a pull request. Use when the user asks to open, create or raise a PR, or to push a branch for review.
---

# Open a PR

1. **Stop for approval before the push.** "Open a PR" is not approval to push. Show the branch, its commits and the draft title and description, ask, and push only after a yes. Skip the stop only when the user has already approved this push.
2. **The description says why, then the evidence:** what failed before the change and what passes now. Get it by running it: the test or reproduction on the base commit, then on the branch, with the commands and their real results. Never claim a result you did not see.
3. **Wait for CI with a monitor:** a background check that wakes you when the state changes. Never a sleep loop or repeated polling.
