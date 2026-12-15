---
name: cloudflare-cost-review
description: Review Cloudflare code and configuration for idle billing, recurring work, and scale before deployment; verify affected meters after rollout.
---

# Cloudflare cost review

Review the cost of keeping the system available, including periods with no useful work. Functional correctness and low CPU do not establish affordability.

Apply this review to changes in Cloudflare execution, background producers, cache publication, storage retention, or resource cardinality. A configuration change that adds repositories, tenants, regions, profiles, or previews can change the workload without deploying code. Keep unrelated UI or copy edits outside this workflow.

## Establish the budget and evidence

Read the project's budget, freshness, performance, and deployment requirements. Resolve the intended account from repository configuration or confirmed context, and select it explicitly for every scoped operation. Use the `cf` CLI; follow the installed Cloudflare skill when available and discover commands through CLI help/search.

Confirm current product pricing, allocation/units, billing periods, and shared included allowances. A subscription price is not a spending cap, and a separate resource does not create another allowance. Use the project's planning margin; otherwise state the assumed headroom rather than inventing a policy.

Collect raw meter usage, including other apps, previews, imports, and operator work. Separate CPU, invocation requests, DO duration, messages, database rows/storage, R2 operation classes/storage, and telemetry ingestion/storage. Missing billing access stays explicit: use existing authorized analytics when available, label estimates, and do not manufacture an exact invoice or change credentials to obtain one.

## Model the execution and its scale

For each changed producer or long-lived operation, answer:

- What starts it, how many instances can exist, and what wakes or rearms it?
- With zero queued jobs and healthy hosts, what remains active or keeps writing?
- Which part of execution is billable: CPU, pending I/O, elapsed duration, allocation, messages, or operations?
- What ends it after completion, cancellation, disconnect, removal, ownership loss, or deployment?
- How are duplicates, retries, and ownership coordinated across isolates?

Inspect awaited fetches, long polls, streams, timers, alarms, reconnect loops, and leases. Verify current DO hibernation and eligibility rules for the actual transport. Sleeping, awaiting I/O, a `polling` flag, and low CPU do not prove that billable duration stopped. Separate durable coordination from long-lived network waits where that reduces metered lifetime while preserving the protocol.

Calculate the zero-work baseline and the full configured fan-out. Include automatic repository/tenant × profile/region multiplication, foreground fallbacks, retries, housekeeping, cleanup, and abandoned resources. Bound the repeating workload over the actual billing cycle; a bounded invocation or batch does not bound monthly usage.

For caches, inspect all publishers. Equivalent source updates, unchanged heartbeats, cold isolates, and deployments should reuse compatible models instead of rebuilding and durably publishing the same content. Preserve original freshness timestamps and account for recovery/fallback work.

Read [billing-model.md](references/billing-model.md) when calculating duration, projecting repeating work, or interpreting shared meters and rounding.

## Verify behavior and cost together

Add focused regression checks for the changed cost mechanism. For an idle listener, hold the upstream poll unresolved and verify that durable coordination is not responsible for the entire wait. Also verify ownership fencing, cancellation, replay, and required durable-effects-before-acknowledgment ordering. Exercise the configured fan-out and removal of old alarms or resources, not only a single successful job. Keep real billable-meter assertions in production verification rather than pretending a unit test measures Cloudflare's bill.

Preserve required freshness, complete initial content, job pickup, capacity, security, and cleanup. A test that asserts an expensive loop stays alive needs a companion cost/lifetime invariant. Do not meet the budget by silently disabling legitimate work, stretching freshness, or dropping required history.

Within the user's existing authorization, save a production baseline, deploy through the repository's workflow, and confirm the intended version serves traffic. Compare nonoverlapping usage windows for the affected app and the account. Retain sample counts, workload mix, warm-up, time bounds, and ingestion lag; a short quiet sample is preliminary. Inspect recipient meters too: moving waits or writes can reduce one charge while increasing CPU, requests, rows, or logs elsewhere.

Forecast the remainder with separate quiet, busy, release, and game/event periods. Report measured overruns, unknown meters, and assumptions. Corrective fixes can proceed within their authorized scope while reducing an existing overrun; disclose the remaining gap instead of introducing a new approval gate or claiming the entire budget is met.

For public reports only, redact Cloudflare account IDs, customer identifiers, and sensitive billing details. This includes reports in public PRs and issues, along with any screenshots or attachments. Use anonymous labels and aggregate or relative changes that keep private spending confidential. In authorized private reports, retain the details needed to verify the calculations.

Close with the affected meters, idle baseline, configured fan-out, cycle forecast, functional evidence, production evidence, and unresolved costs. Keep a known overrun open with a concrete next action and the evidence needed to close it. Alerts provide notification; affordability requires a measured workload model. This skill does not authorize unrelated infrastructure changes, credential changes, or destructive cleanup.
