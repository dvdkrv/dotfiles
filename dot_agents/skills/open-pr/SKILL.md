---
name: open-pr
description: Opening a pull request. Use when the user asks to open, create, raise or prepare a PR, or to push a branch for review.
---

# Open a PR

1. **A request to open a PR approves the push and the PR; create it as a draft** (`gh pr create --draft`). Marking it ready for review needs its own approval. When the user asked for neither the push nor the PR, show the branch, its commits and the draft title and description, and stop for approval.
2. **The description says why, then the evidence:** what failed before the change and what passes now. Get it by running it: the test or reproduction on the base commit, then on the branch, with the commands and their real results. Never claim a result you did not see.
3. **Wait for CI with a monitor:** a background check that wakes you when the state changes. Never a sleep loop or repeated polling.
