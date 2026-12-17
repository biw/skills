# Measuring peaks and decisions

The source is [Steinhoff’s slides 26–50 and 52–71](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=26). The data contract and safeguards below are an implementation for new projects. Wooga did not publish its event schema here.

## Define close before counting it

Work backward from the win condition. A credible near win is a **lost** attempt that leaves a specific, small, recoverable gap. Count each failed attempt at most once. A dramatic animation on its own proves nothing about proximity.

- For a collection level, consider exactly one reachable item missing after all automatic effects settle. Check that one additional legal move would really reach it under a stated rule for random draws.
- For a score goal, replay the final state and see if the shortfall fits a plausible next action. Avoid a flat percentage when achievable moves have very different values.
- For multiple goals, verify every other condition is satisfied and that the remaining action is feasible. Check for sealed areas, exhausted tools or irreversible mistakes.
- For a continuous round without a finish condition, first define an explicit test milestone. Otherwise leave the FUUU field unreported.

Keep the test fixed across builds. Review a sample of replays near the boundary. Ask players independently what they thought was missing. Record whether the objective and apparent gap were visible before the result screen.

## Count consistent populations

1. Use one journey per participant, level, build and comparable cohort. Start at first entry and stop at the first win or at the study cutoff. Exclude post-win replays. Keep the rules for assists and quits explicit. Do not split the middle of a journey when a booster is used.
2. Observed attempt loss rate is resolved losses divided by all resolved attempts. Include attempts from people who have yet to win. A player who leaves halfway through a board has an exit, with no additional resolved attempt unless the game actually records a loss.
3. Among completed journeys only, sum attempts through the first win and divide by the sum of near losses over those same journeys. This equals the ratio of the two averages over the same people. Averaging individual ratios can discard players with zero close losses.
4. Also report entrants, first-try wins, wins observed, explicit exits, incomplete journeys and exposure. A low FUUU among a handful of finishers can hide a large group that never got close. Silence after a session is an incomplete observation unless a defensible return window has been defined.
5. Plot levels in campaign order. Identify what happened before each peak, whether the next relief level actually lets players recover and whether the baseline rises in later chapters. Do not equate an attempt loss rate with the fraction of players who abandon a level.

## Run a local check

[review.mjs](../scripts/review.mjs) runs on Node.js 22 or later with no package dependencies. Run from the skill folder or supply the full script path. Provide at least one CSV. Use `-` for standard input with either input. The command writes JSON to standard output. Use pseudonymous journey IDs.

```sh
node scripts/review.mjs journeys.csv --turns boards.csv --reference 10
node scripts/review.mjs --turns boards.csv
```

Sample `journeys.csv` uses the two figures in the talk and one constructed case. Each row represents a journey. `attempts` includes the winning attempt if present. `near_losses` excludes wins and unresolved attempts. `result` is `won`, `left` or `open`. Optional `role` records the design intent. Optional `build` and `cohort` distinguish comparable groups in both files.

```csv
build,cohort,level,role,journey,attempts,near_losses,result
test,base,A,blocker,a1,100,5,won
test,base,B,blocker,b1,100,25,won
test,base,C,blocker,c1,10,1,won
test,base,C,blocker,c2,24,0,left
test,base,C,blocker,c3,3,0,open
```

A and B give 20 and 4. C gives 10 among completers, yet only one of three entrants has won. Investigate the other two, even though C is within the reference. The tool flags values strictly greater than the reference. It returns null with a reason if no one won, every completer won on the first attempt, or completers recorded losses but none were close. A zero denominator never means the level is fine.

Sample `boards.csv` uses one row per observed decision. Count recognizable action groups. Include a move in `good` when the player has a credible reason to choose it, such as immediate progress or setting up a better next move. Use one consistent scoring rubric across boards.

```csv
build,cohort,level,possible,good
test,base,A,6,1
test,base,A,5,3
test,base,B,1,1
test,base,B,0,0
```

Inspect the two histograms as well as their joint coverage. Check a zero-choice state for goal resolution, automatic reshuffle or a genuine dead end. A rare forced turn can be intentional. Distinguish the choices visible to a person from the engine's legal actions.

## Tune one explanation at a time

| Signal                                               | Next probe                                                                 | Candidate edit                                                                  |
| ---------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Many losses, rare close calls                        | At what action does success first become practically impossible?           | Move a blocking constraint later, or create a reachable intermediate goal.      |
| Frequent close calls, high exits                     | Can players name a different next action? How long before they can try it? | Make the missed opportunity readable or shorten replay overhead.                |
| Many legal moves, one meaningful move on every board | Does the same greedy action always win?                                    | Make a setup action occasionally outperform immediate scoring.                  |
| Few people win after a rules change                  | Compare identical states under the old and new rules.                      | Restore a lost option or test a less punishing first encounter.                 |
| Randomness dominates                                 | Replay a simple policy and a stronger one over the same unseen seeds.      | Protect an actionable opening, or let player choices steer later opportunities. |

Check early, midgame and last-turn states. Change one factor, compare outcomes using both held-out and matched seeds, and watch how real players explain the choice. Treat a short run as a diagnostic, never as a retention forecast.
