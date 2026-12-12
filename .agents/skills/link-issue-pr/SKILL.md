---
name: link-issue-pr
description: >-
  Always link GitHub issues to pull requests with closing keywords so issues
  automatically close when merged. Use this skill whenever creating, updating,
  or reviewing a pull request in this repository.
---

# Link Issue and Pull Request

Every pull request in this repository that implements or fixes a tracked GitHub issue must be linked to that issue using a GitHub closing keyword.

## Steps

1. **Identify the issue number(s):**
   - Check the current branch name (for example, `feat-issue-7` maps to `#7`).
   - If the branch name does not contain an issue number, check `gh issue list` or ask the user which issue the PR addresses.
   - If the PR resolves multiple issues, list each one on its own line.

2. **Include closing keywords in the PR body:**
   - Place `Closes #<number>` at the top of the pull request description (e.g., `Closes #7`).
   - Accepted GitHub keywords: `Closes #N`, `Fixes #N`, `Resolves #N`. Never omit the `#` or use prose like "Closes issue 7".
   - When using `gh pr create` or `gh pr edit` in PowerShell, pass the body via a single-quoted here-string (`@' ... '@`) or `--body-file` so markdown backticks and newlines are preserved.

3. **Target the right base branch:**
   - Feature PRs in this repository target `develop` (`--base develop`).
   - Note: GitHub links the issue immediately in the Development panel, and automatically closes the linked issue when the PR (or `develop`) is merged into the repository's default branch.

4. **Verify the link:**
   - Run `gh pr view <pr-number>` and confirm `Closes #<number>` appears cleanly in the PR body with no broken formatting.
