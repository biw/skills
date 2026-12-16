# Beacon Canal • a seven-level tuning pass

This is an original paper prototype for fast retries. All predictions are design hypotheses. The underlying questions come from [the talk](talk-map.md).

## Rules and levels

Four tanks A → B → C → D hold zero, one or two drops each. Tap an open valve to add one drop and spend one turn. When a tank reaches three, it empties, lights its beacon permanently and spills one drop into the next tank. D spills off the board. A lit tank still spills. A closed valve prevents direct taps but allows incoming spills.

Show the current levels, dark beacons, legal valves, upcoming closures and turn budget. On levels with rain, the final tap also delivers one drop to B or D with equal chances after the tap's spills settle. Preview both possible destinations. Draw once and resolve all spills before checking the outcome. Win as soon as every beacon is lit after resolution. Lose with any dark beacon at zero turns. Retrying restores the listed state.

Read `2120` as A at two, B at one, C at two and D empty. Only the named beacons begin dark. A route lists taps in order. All routes below win under either rain outcome.

| Level | Role    | Tanks | Dark | Open valves                    | Turns | Rain | Route | Decision under test                                       |
| ----- | ------- | ----- | ---- | ------------------------------ | ----: | ---- | ----- | --------------------------------------------------------- |
| 1     | Relief  | 2200  | B    | ABCD                           |     3 | No   | B     | Notice a full tank can light.                             |
| 2     | Buildup | 1120  | BC   | ABCD                           |     3 | No   | BB    | Set up a spill instead of taking an immediate light at C. |
| 3     | Blocker | 1212  | BCD  | ABCD                           |     2 | No   | BC    | Reach D through C to save a tap.                          |
| 4     | Relief  | 2222  | BCD  | AB                             |     3 | No   | B     | See a chain pass through closed valves.                   |
| 5     | Buildup | 1121  | BCD  | ABD                            |     4 | Yes  | BBD   | Use B to reach closed C. Finish before the rain.          |
| 6     | Blocker | 2022  | BCD  | ABCD, then AD on the last turn |     3 | Yes  | BBA   | Prepare B before the gate closes.                         |
| 7     | Relief  | 2222  | D    | ABCD                           |     2 | No   | A     | Any first tap lights D. Enjoy the chain.                  |

## Read the early peak

On level 3, B and D both light immediately. B also feeds C. C is a credible setup for B. D spends a turn on a beacon a spill could light for free. The first decision therefore has four visible actions and two routes to guaranteed success, beginning with B or C. Test whether people can explain the difference after seeing the spill.

Predefine a close loss as a finished attempt that would win with one extra legal tap, preserving the last valve state and granting no extra rain. After DB, only C is dark at two drops. A single C works. After DD, B and C are still dark, and the one-tap test fails. Log the two losses differently. Compare retries on level 3 with first-attempt wins on level 4 using the [measurement guide](measurement.md).

## Run a controlled comeback test

Pause level 6 after DB. The tanks are `2120`, B and C are dark and only A and D accept taps. A is the only useful choice. D cannot reach either goal.

| Final tap | Rain | Resolution                                                                  | Outcome                   |
| --------- | ---- | --------------------------------------------------------------------------- | ------------------------- |
| A         | B    | A spills to B, leaving B at two. Rain tips B, B tips C and C spills into D. | `0001`, win at zero turns |
| A         | D    | A spills to B. Rain falls too far downstream.                               | `0221`, loss              |
| D         | B    | D rises to one and rain raises B to two.                                    | `2221`, loss              |
| D         | D    | D receives both drops.                                                      | `2122`, loss              |

Both `0221` and `2221` leave B and C dark at two drops. Only `2221` is a close loss. One more tap at A would light both. At `0221`, A is empty and neither remaining valve can finish it in one tap. A metric based on beacons alone would miss that distinction. Check that the UI makes it clear. Then replay **BBA** with each draw. Preparing B twice guarantees the chain. The weaker DB opening leaves room for recovery without making careful play pointless.

In the first playtest, watch the final tap, the light sequence and the decision to retry. Ask which earlier decision mattered. If players credit only the rain, preview the spill path when a tank is one drop short. Keep the rules and draws fixed for this comparison. If the cue fails to improve explanations or future choices, revisit the earlier teaching levels. Check that level 7 still feels like a release.

## Transfer to a different game • Super Snake

Steinhoff’s questions also work in an arcade game if you define a bounded test. This example proposes a **five-apple manual run** as an analysis milestone. It leaves the actual full-board win, rewards and controls unchanged. Stop counting each attempt at the fifth bite or an earlier crash. Analyze automated boards separately.

For this test, a close loss means that **one valid steering decision at the last available input window would have completed the milestone**. Replay from the saved state, including any queued moves and the correct border rule. An input that the game would reject cannot rescue a run. This is a deliberately narrow definition to validate with players.

On a 10×10 board with zero-based coordinates, place the head at (9, 4) moving right after four bites. The body runs left through (1, 4) and ends at (1, 5). The queue is empty. Use one ordinary apple.

| Apple  | Border     | Continue right | Turn up          | Classification                                                                |
| ------ | ---------- | -------------- | ---------------- | ----------------------------------------------------------------------------- |
| (9, 3) | Solid      | Crash          | Fifth bite       | A close loss if the player continued straight.                                |
| (8, 3) | Solid      | Crash          | Still four bites | A loss outside this definition. No legal input reaches the apple in one step. |
| (9, 3) | Borderless | Move to (0, 4) | Fifth bite       | Continuing straight keeps the attempt alive.                                  |

The player can continue, turn up or turn down. Counting alternative **routes** over the next few ticks is more informative here than trying to reach seven immediate inputs. If a replay shows a valid turn was queued but ignored, investigate input handling before adjusting difficulty. Keep enabled upgrades and retry speed comparable across the runs you measure.
