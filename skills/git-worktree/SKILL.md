---
name: git-worktree
description: Use before the first edit of a new local coding task to create or reuse a Git worktree, apply repository setup, and handle later requests to start its dev server.
---

# Git Worktree

## Decide once per task

- Keep read-only work, questions, and non-Git tasks in place. Honor explicit checkout instructions.
- Check the session's selected path, `git rev-parse --show-toplevel`, `git worktree list --porcelain`, and `git status --short --branch`. The first worktree is the primary checkout.
- Reuse the task's checkout for follow-ups, resumes, setup retries, and server requests, even if commands default back to the primary checkout. Continue in an existing linked worktree or Conductor workspace without repeating setup. Preserve the starting point for work on a specific branch, PR, or local edits.
- For a fresh coding task in the primary checkout, create one worktree before editing. Leave the original branch, index, and uncommitted files alone.

## Create and enter the worktree

Honor a supplied branch name or GitHub username. Otherwise resolve `<github_username>` with `gh api user --jq .login --hostname github.com`. For GitHub Enterprise Server, substitute the repository's GitHub hostname. If the CLI lookup fails, use a connected GitHub account on the same host. If the login is still unknown or ambiguous, ask once for the username. Never infer it from the repository owner, Git author, or local account.

1. Derive a short lowercase task slug like `fix-login-redirect`. Use `~/worktrees/<repo>/<task>` and default to branch `<github_username>/<task>`. If either name is taken by unrelated work, append the same number to the task slug in both.
2. Honor an explicit base. Otherwise identify the default branch with `git ls-remote --symref origin HEAD` and fetch it. Substitute the sole remote if needed. Use the freshly fetched commit and stop if fetching fails. For local-only repos use committed `HEAD`. Before switching, record the base branch name without the remote prefix for `CONDUCTOR_DEFAULT_BRANCH`.
3. Run `git worktree add --no-track -b` with the new branch, absolute destination, and base commit. In an empty repo use `git worktree add --orphan -b` without a base. Never force a checkout.
4. Move the active session to that **existing path** using Codex's available directory controls or Claude Code's `EnterWorktree`. Check `pwd`, the Git root, and the branch in a fresh command. If the session defaults elsewhere, explicitly target the worktree for every command and use absolute paths for edits. Read the worktree's project instructions.

## Prepare the new checkout

Repository setup is optional. If present, read `.conductor/settings.toml` from the primary checkout and merge `.conductor/settings.local.toml` overrides by key. Fall back to legacy `conductor.json` scripts when team TOML is absent.

1. Select files from the primary checkout using `.worktreeinclude` if present, otherwise `file_include_globs`, otherwise `.env*`. An empty rule set stays empty. For `.worktreeinclude`, use `git ls-files --others --ignored --exclude-from=.worktreeinclude -z` to find candidates. Check nested `!` exclusions explicitly because Git may match a parent directory first. Verify the candidates with `git check-ignore --stdin -z` in both checkouts. Copy only ignored regular files, preserving relative paths and permissions. Skip symlinks and existing destinations. Never expose or stage secrets.
2. Apply shared `environment_variables`, then `environment_variables.local`. Set `CONDUCTOR_IS_LOCAL=1`, `CONDUCTOR_ROOT_PATH` to the primary checkout, `CONDUCTOR_WORKSPACE_PATH` to the new checkout, `CONDUCTOR_WORKSPACE_NAME` to its directory name, and `CONDUCTOR_DEFAULT_BRANCH` to the saved **base** branch name (`trunk` when branching from `origin/trunk`). Assign `CONDUCTOR_PORT` the first of ten consecutive free local ports.
3. Run the trusted repo's `scripts.setup` once if configured, from the worktree with that environment in non-interactive zsh on macOS or bash on Linux. On failure, report the failing step and recover in the same checkout.
4. Note the branch, path, setup result, port, and local dev action in the conversation. Continue the coding task. Keep the worktree and branch afterward.

## Start a server only when asked

1. Reuse the task worktree and check for an existing server. Re-read the **primary checkout's** team and local settings and merge them again. Machine-local overrides may exist only there.
2. Select the requested local `scripts.run.<id>.command`, the matching default dev action, or legacy `scripts.run`. Exclude cloud-only actions. If none fits, consult project instructions.
3. Execute the chosen command **in the worktree** with the same workspace variables, base branch, and port as setup. Use a persistent terminal, verify the actual URL, and report it. Leave archive actions alone.
