---
name: cli-first-lookup
description: Look up, search for, or verify information from files, services, or websites. Check for a suitable CLI before using browser or desktop controls.
---

# CLI-first lookup

Keep the user's browser and desktop available during read-only lookups. Honor the lookup method if the user specifies one.

## Workflow

1. **Check for a command-line path.** Identify the source and the information needed. Consult relevant service skills or project documentation for a supported CLI. Check availability with `command -v` and use the CLI's help if the syntax is unclear. Run a suitable read-only command with existing access and select the intended account or workspace when relevant. Follow applicable service guidance when choosing between a CLI and a connector.
2. **Resolve gaps without using the UI.** If the CLI is unavailable, lacks access, or returns incomplete or stale data, try a suitable connected tool, built-in web search or fetch, or a documented read-only API. Check that the result comes from the intended source and answers the question.
3. **Use computer controls only for the part that still requires the UI.** Identify the missing information and why the available non-UI paths cannot provide it. Prefer a background browser or isolated session when available. Keep any interaction with the user's active browser or desktop limited to the required steps.

For a GitHub PR's status, `gh pr view 123 --json state,reviewDecision` returns the state and review decision. For a public announcement without a known URL, use web search. If a report exists only in a signed-in dashboard, retrieve the required fields there after checking for a suitable CLI, connector, or documented API.
