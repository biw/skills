# Billing models and review examples

Use current product documentation and the account's entitlements before applying rates. The examples below explain workload units; they are not a live price sheet or a production forecast.

## Persistent idle work

For a recurring poll that keeps a runtime billable while waiting:

```text
instances = configured keys × profiles × environments × overlapping owners
active fraction ≈ billable poll seconds / (poll seconds + eligible idle seconds)
duration GB-seconds = instances × allocated billing GB × active fraction × period seconds
```

The fraction is a first-order model, not a guarantee: event-handler overhead, SDK retries, time between events, pending tasks, and the runtime's eligibility rules can change the billable lifetime. Use the provider's memory units and allocation, including any minimum allocation, rather than substituting actual resident memory.

Illustrative example: 20 repositories × two profiles gives 40 listeners. If each has a 0.128-GB billing allocation and waits 50 seconds followed by one eligible idle second, it consumes approximately 433,694 GB-seconds/day, or 13.0 million over 30 days, even with zero jobs. Shortening each wait and immediately repeating it may leave the active fraction nearly unchanged.

Ask whether the protocol needs continuous listening, who must own the durable state, and whether both responsibilities need the same runtime. Closing sessions or delaying reconnection can strand work; retaining an always-billed coordinator can be expensive. Preserve listening and recovery while putting the network wait in an appropriate execution context.

## Repeating publication and requests

```text
cycle operations = idle ticks × keys per tick × operations per key
                 + meaningful updates × affected keys × operations per publication
                 + foreground misses, retries, recovery, cleanup, and operator work
```

Measure producer work separately from request traffic. User traffic can fall while a timer continues preparing every unchanged model. Configuration growth can multiply work even when code and traffic are stable. Check cross-isolate ownership; an in-memory mutex does not deduplicate different isolates.

A replacement should have a forecast for every affected meter. For example, moving a poll into ordinary Worker requests changes request/CPU usage, while short DO transactions still consume compute requests and storage operations. Batch compatible reads, skip unchanged writes, and verify the actual new rates.

## Meter and accounting pitfalls

| Observation                 | Interpretation needed                                                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Low Worker CPU or zero jobs | Neither bounds DO wall-clock duration while waiting.                                                                                                       |
| Total R2 operations         | Obtain operation types and outcomes; Class A and Class B have separate allowances.                                                                         |
| DO invocation counts        | Reconcile HTTP, RPC, alarms, and raw incoming messages; apply any message conversion only to eligible messages and avoid overlap.                          |
| Database query counts       | Measure rows scanned/written, including index work; queries and result counts are different units.                                                         |
| Current or daily peak bytes | Distinguish footprint, separately observed resource peaks, and accrued GB-months. Do not price a full month of today's footprint as spend already accrued. |
| Log/trace event bytes       | Separate ingestion from queryable retained storage, carryover, and other pooled datasets.                                                                  |
| Sampled analytics totals    | Check sampling/weighting semantics, retention, group limits, and time coverage. Do not multiply already weighted sums by sample intervals again.           |
| Shared account overage      | Allocate app shares only with an explicit method. Shared allowances and rounded billing units do not create independent app invoices.                      |

Use the actual meter-specific reset window. Forecast each remaining busy window explicitly, include other apps and existing consumption, and apply product-specific rounding after allowances. Threshold crossings can produce a step in dollar charges without a new daily traffic spike. Distinguish an invoice, accrued meter estimates, a fixed-footprint run rate, and a workload scenario.

## Behavioral checks for a review

- Adding repositories with no code change: recompute all repository/profile listeners and preparation keys, including idle work.
- Zero jobs, healthy capacity: test the cost/lifetime invariant while the upstream wait is unresolved, then prove that a new job is still picked up promptly.
- Repeated equivalent updates: verify complete, fresh model reuse without a durable write per heartbeat.
- Host disconnect or new deployment: verify cancellation, fencing, unacknowledged-message replay, and retirement of previous loops.
- A cheaper corrective release while another meter is over: proceed only within the user's authorization and report remaining overruns; do not convert the review into a permission ritual or a zero-cost certification.
- A three-minute drop in duration: report preliminary evidence, inspect CPU/requests/rows/logs, and keep representative busy-window and whole-cycle verification outstanding.

## Primary documentation

- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Durable Object compute and storage pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)
- [Durable Object lifecycle](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- [R2 pricing and operation classes](https://developers.cloudflare.com/r2/pricing/)
- [Billable Usage](https://developers.cloudflare.com/billing/manage/billable-usage/)
