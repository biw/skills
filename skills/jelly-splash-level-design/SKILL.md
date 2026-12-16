---
name: jelly-splash-level-design
description: Design and tune casual puzzle levels with the Jelly Splash GDC method. Use for difficulty curves, near wins (FUUU factor), move choices, and balancing skill, luck and last-move comebacks.
---

# Jelly Splash level design

Use [Florian Steinhoff’s GDC 2014 talk](https://gdcvault.com/play/1020579/Jelly-Splash-Puzzling-Your-Way) as a design method. The [talk map](references/talk-map.md) links decisions to the original slide numbers, timecodes and Q&A. Distinguish Wooga’s historical targets from your own proposals. Keep the user’s rules and intended audience. Design original boards and mechanics.

Start with the current rules, one representative level and its neighbors. Identify the objective, what consumes a turn, how the player loses, what persists, and how long or costly a retry is. In an endless game, pick an existing bounded objective or a clearly labeled test milestone. Never invent a level win from a routine score event.

## 1. Shape the sequence, then inspect the peaks

Draw attempt loss rate against level order for one comparable group. Label intended roles separately from measured results. With no data, draft a target curve and say what would falsify it.

- **Relief** gives players an immediate payoff for mastery or a low-risk introduction to one new rule. Preserve the easy floor late in the game.
- **Buildup** changes a decision and prepares a specific skill the next peak will test. Vary how many steps lead into a peak.
- **Blocker** concentrates challenge in a legible objective using known skills. Follow it with genuine relief. When peak difficulty is high enough, vary the distance between peaks before raising the ceiling.

Steinhoff’s chart marks approximately 5%, 30% and 95% losses respectively. It is an illustrative curve across all players, including assisted play. Treat the values as case evidence. Test an early, genuinely losable challenge and a quick retry. Steinhoff advocated a first-session loss. Keep the outcome responsive to play.

**Diagnose a hard level before easing it.** Define a near win in objective terms before looking at outcomes. For journeys ending at the first win, divide total attempts including winning attempts by total near-winning losses in those same journeys. A smaller FUUU factor means near wins occur more often. For 100 attempts, 5 close losses gives 20 and 25 gives 4. Wooga flagged values above 10. Calibrate to retry time and access. A long wait or limited lives calls for more frequent credible progress.

Keep exits and unfinished journeys visible. Zero close losses and no completed journeys are different cases. Inspect retry behavior and replays alongside complaints. Use [measurement rules and the local analyzer](references/measurement.md) for real data, sparse cases, or sample calculations.

## 2. Pace the decision inside a turn

Freeze an opening, middle and late board. From what a player can see, list plausible moves, shortlist moves that serve the objective, then explain which one you would take. Count distinct decisions once even if several gestures produce the same result. Include setup moves whose payoff arrives next turn.

Wooga aimed for roughly 3–7 visible candidates and 1–3 strong contenders, often a single clear favorite with occasional real dilemmas. Adjust for the game’s action grammar. If choices feel arbitrary, add a readable tradeoff. If evaluating them is tiring, simplify the board or clarify the objective. A forced move can earn its place as a short dramatic beat.

## 3. Make uncertainty worth playing through

Separate what the player can learn from what the game samples. Test the same choice across several draws and several choices against the same draw. Check whether stronger reasoning improves outcomes and whether a player can explain their contribution. Steinhoff’s suggested 70%+ actual luck and roughly 50% perceived luck are subjective design figures. Do not turn them into a win probability, a randomized input override or an invisible quota.

Trace a plausible comeback backward from a threatened goal through a legal chain of effects to a deliberate last action. Resolve the entire chain before declaring defeat. Show the cause, the unexpected consequence and the final objective count. Test both a recovering seed and a clean loss. If the rules are deterministic, preserve them and find a discoverable turnaround instead.

## Use the method in the requested work

For creation, specify or implement the requested sequence in the existing game format. Supply concrete starting states, legal actions, success and failure conditions, and reproducible checks. For tuning, show the failing decision, the change, and a replay that would disprove the diagnosis. Preserve difficulty when feedback or near-win frequency is the real issue. Test the new level and both neighbors. Keep generated fixtures, bots, targets and human evidence clearly distinguished.

See [a worked sequence, replayable endings and a Super Snake example](references/worked-example.md) for a compact model. When reporting, connect the change to an observed player decision, the relevant evidence and the next test. Keep commercial goals and any paid mechanics within the user's brief.
