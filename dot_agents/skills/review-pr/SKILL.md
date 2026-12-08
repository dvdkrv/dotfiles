---
name: review-pr
description: Reviewing a pull request, or handling the review of your own. Use when the user asks to review a PR or a diff, or to address, answer or fix review comments.
---

# Review a PR

## Reviewing

1. **Check the diff against what was asked,** from the PR description and the issue it links (read them with `gh pr view`); **then, separately, against the repository's standards:** its README, its conventions and the code around the change. Report the two apart.
2. **Check every claim against real data before reporting it,** the PR's and your own: run the tests, reproduce the bug, measure. Never report a result you did not see.
3. **List the findings by severity** (blocking, should fix, nit), each with `file:line`.

## Handling a review of your PR

4. **Judge each comment on its merits before changing anything:** read the code, run a check.
5. **When it is right:** fix it with a test, reply naming the fix and its test, then resolve the thread.
6. **When it is wrong:** reply with the evidence (the check you ran and its output) and change nothing.

Commands for replying and resolving: [references/github.md](references/github.md).
