---
name: git-worktree
description: Use before the first edit of a new local coding task to create or reuse a Git worktree, apply repository setup, and handle later requests to start its dev server.
---

# Git Worktree

## Choose the checkout once

- Keep questions, read-only work, and non-Git tasks in place. Honor explicit checkout instructions. Preserve the starting point for a requested branch, PR, or local edits.
- Check the session path, `git rev-parse --show-toplevel`, `git worktree list --porcelain`, and `git status --short --branch`. The first worktree is the primary checkout.
- In Codex, also call `list_worktrees` when available. Follow every `nextCursor`, even on empty pages. Match active attachments to **this repo and task**. A Git worktree can exist without a Codex attachment.
- Reuse the task's checkout for follow-ups, resumes, setup retries, and server requests, even if commands default to the primary checkout. Stay in an existing linked worktree or Conductor workspace without repeating setup. For a fresh checkout created by `/worktree`, keep its selected base and finish only the missing branch and setup steps there.
- For a fresh coding task in the primary checkout, create one worktree before editing. Leave the primary branch, index, and uncommitted files alone.

## Plan a new worktree

1. Honor a supplied branch name or GitHub username. Otherwise resolve `<github_username>` with `gh api user --jq .login --hostname github.com`. For GitHub Enterprise Server, substitute the repository's GitHub hostname. If the CLI fails, use a connected account on that host. If still unclear, ask once. Never infer the login from the repository owner, Git author, or local account.
2. Derive a short lowercase task slug like `fix-login-redirect`. Default to branch `<github_username>/<task>`. If an unrelated branch or fallback path is taken, suffix the slug with a number.
3. Honor an explicit base. Otherwise identify the remote default with `git ls-remote --symref origin HEAD` and fetch it. Substitute the sole remote if needed. Use the freshly fetched commit and stop if fetching fails. For local-only repos use committed `HEAD`. Save the base branch name without the remote prefix for `CONDUCTOR_DEFAULT_BRANCH`.

## Create one checkout

**Codex-managed worktrees.** Prefer native tools when they target this repository. The interactive `/worktree` command is for the user between turns.

1. Call `create_worktree` once with `allowAsync: true`. Supply `ref` for a specific base or when the remote default is unavailable.
2. Poll `get_worktree_creation_status` with the returned `operationId`, spacing out checks until creation finishes. Never start another creation while pending. If status is lost, recheck Codex attachments and Git worktrees before proceeding.
3. Creation leaves the session in its original directory. Use the returned `workspaceRoot` even if registration fails. Verify that its Git root is a distinct checkout of the same repository (compare `git rev-parse --path-format=absolute --git-common-dir`), then check its base commit and status. If the outcome remains uncertain, report it and stop before writing.
4. For a fresh detached checkout, run `git -C "<workspaceRoot>" switch -c "<branch>"` at its current commit. Preserve an existing branch. Never reset or force a checkout.

**Git fallback.** Use Git directly in Claude Code, when native tools are unavailable, for a requested path, or for an empty repo. After a native error, fall back only on confirmed failure with no pending operation or checkout.

Use `~/worktrees/<repo>/<task>` unless the user specified a path. Run `git worktree add --no-track -b <branch> <absolute-path> <base-commit>`. In an empty repo use `git worktree add --orphan -b <branch> <absolute-path>`.

**Work in the selected path.** Use available directory controls or Claude Code's `EnterWorktree` for the existing path. Verify `pwd`, the Git root, and branch in a fresh command. If the session defaults elsewhere, target the worktree for every command and use absolute paths for edits. Read its project instructions.

## Prepare the new checkout

Repository setup is optional. If present, read `.conductor/settings.toml` from the primary checkout and merge `.conductor/settings.local.toml` overrides by key. Fall back to legacy `conductor.json` scripts when team TOML is absent.

1. Select files from the primary checkout using `.worktreeinclude` if present, otherwise `file_include_globs`, otherwise `.env*`. An empty rule set stays empty. For `.worktreeinclude`, use `git ls-files --others --ignored --exclude-from=.worktreeinclude -z` to find candidates. Check nested `!` exclusions explicitly because Git may match a parent directory first. Verify the candidates with `git check-ignore --stdin -z` in both checkouts. Copy only ignored regular files, preserving relative paths and permissions. Skip symlinks and existing destinations. Never expose or stage secrets.
2. Apply shared `environment_variables`, then `environment_variables.local`. Set `CONDUCTOR_IS_LOCAL=1`, `CONDUCTOR_ROOT_PATH` to the primary checkout, `CONDUCTOR_WORKSPACE_PATH` to the new checkout, `CONDUCTOR_WORKSPACE_NAME` to the task slug for managed paths or the fallback directory name, and `CONDUCTOR_DEFAULT_BRANCH` to the saved **base** branch name (`trunk` when branching from `origin/trunk`). Reuse the assigned `CONDUCTOR_PORT` or choose the first of ten consecutive free local ports.
3. Check native setup results, logs, and expected outputs. A successful checkout alone does not prove setup ran. Run only missing steps of the trusted repo's `scripts.setup` from the worktree with that environment in non-interactive zsh on macOS or bash on Linux. Never repeat completed setup. Report failures and recover in the same checkout.
4. Note the branch, base, path, setup result, port, and local dev action in the conversation. Continue the coding task. Leave cleanup to the user or host.

## Start a server only when asked

1. Reuse the task worktree and check for an existing server. Re-read the **primary checkout's** team and local settings and merge them again. Machine-local overrides may exist only there.
2. Select the requested local `scripts.run.<id>.command`, the matching default dev action, or legacy `scripts.run`. Exclude cloud-only actions. If none fits, consult project instructions.
3. Execute the chosen command **in the worktree** with the same workspace variables, base branch, and port as setup. Use a persistent terminal, verify the actual URL, and report it. Leave archive actions alone.
