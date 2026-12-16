# `biw/skills`

[![skills.sh](https://skills.sh/b/biw/skills)](https://skills.sh/biw/skills)

My personal installable skills for coding agents

## Quickstart

Select and install skills:

```bash
npx skills add biw/skills
```

## Available Skills

- [`address-review-bots`](./skills/address-review-bots/SKILL.md): wait for and triage Claude, Devin, and similar GitHub PR review-bot feedback.
- [`audit-improve-seo`](./skills/audit-improve-seo/SKILL.md): audit and improve technical and on-page SEO, including metadata, indexability, structured data, and generated social images.
- [`better-logging`](./skills/better-logging/SKILL.md): design durable operation outcome events so failures, latency, retries, and rollouts are queryable.
- [`cli-first-lookup`](./skills/cli-first-lookup/SKILL.md): look up information with command-line tools or connected sources before taking control of a browser or desktop app.
- [`cloudflare-cost-review`](./skills/cloudflare-cost-review/SKILL.md): review idle runtime, recurring work, configuration fan-out, and account-wide Cloudflare costs before deployment and after rollout.
- [`conductor-setup`](./skills/conductor-setup/SKILL.md): configure `.conductor/settings.toml`, migrate legacy `conductor.json`, and set up local/cloud Conductor workspace scripts; invoke it as `$conductor-setup` in Codex.
- [`detailed-pr-description`](./skills/detailed-pr-description/SKILL.md): assess test coverage or draft/update review-ready GitHub PR descriptions with change context, risks, follow-up work, and focused code references.
- [`electron-flamegraph`](./skills/electron-flamegraph/SKILL.md): profile Electron main-process CPU usage and analyze `.cpuprofile` files.
- [`git-worktree`](./skills/git-worktree/SKILL.md): create or reuse an isolated Git worktree for a coding task, apply repository setup, and run dev servers on request.
- [`jelly-splash-level-design`](./skills/jelly-splash-level-design/SKILL.md) applies the Jelly Splash GDC talk to difficulty curves, near wins, move choices and last-turn comebacks.
- [`local-browser`](./skills/local-browser/SKILL.md): share Chromium across local coding agents with separate task state, task deadlines, and automatic browser cleanup.
- [`review-fix-address-bots`](./skills/review-fix-address-bots/SKILL.md): compare five persistent GPT-5.6 reviews by default: one Sol, one Terra, and three Luna (or a requested cohort); resolve findings through bounded critique and close GitHub review-bot feedback loops.
- [`setup-cloudflare-pr-previews`](./skills/setup-cloudflare-pr-previews/SKILL.md): set up, audit, or repair Cloudflare Workers PR previews with aliased URLs, branch-isolated D1 databases, migrations, binding injection, stable environments, and PR-close cleanup.

## Git worktrees in Codex and Claude Code

To make the skill available globally in both agents, run this once from the root of this repository.

```sh
npx skills add . --skill git-worktree --agent codex claude-code --global --yes
```

The agent can select the skill on the first coding request, or you can invoke `$git-worktree` in Codex or `/git-worktree` in Claude Code. It reuses the current task's worktree and leaves read-only questions in place.

Codex uses its native worktree tools when available and chooses the checkout location. If you already used `/worktree`, the skill continues there. Claude Code and sessions without those tools use Git directly under `~/worktrees/<repo>/<task>`.

New branches default to `<github_username>/<task>`. The skill gets your login from the GitHub CLI or a connected GitHub account and asks if it can't identify you. It honors optional Conductor settings, skips setup steps already completed, and starts the dev server only on request.

## Browser skill validation

The local-browser integration test uses real Chromium and runs when
`LOCAL_BROWSER_INTEGRATION=1`. Install its pinned dependencies and browser first:

```bash
pnpm --dir skills/local-browser install --ignore-workspace --frozen-lockfile
pnpm --dir skills/local-browser exec playwright install chromium
LOCAL_BROWSER_INTEGRATION=1 pnpm validate
```

The regular validation command skips this integration test when the flag is absent.

## License

MIT
