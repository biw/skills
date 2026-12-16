# Field guide to the GDC talk

Florian Steinhoff, then product lead at Wooga, presented [Jelly Splash at GDC 2014](https://gdcvault.com/play/1020579/Jelly-Splash-Puzzling-Your-Way). These page numbers use the [117-page conference PDF](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf). Times follow the recording at that link. Successive PDF pages sometimes form one animation.

## How to use the three arguments

The opening on [pages 1–20](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=1) pairs an angry public reaction with a victory screen. [Pages 114–116](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=114) revisit that ambiguity. Read a comment together with the situation that prompted it. Check whether the next action was a retry, a new level, an exit or a return much later.

### Put hard levels in context | 01:57 to 08:36

[Pages 21–33](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=21) compare candidate difficulty curves. Inspect both the heights and the horizontal spacing of the peaks. A hard level and the much easier one that follows work as a pair. The second lets mastery register. A new mechanic can appear in that forgiving space, even late in a campaign. The example increases late pressure by compressing the interval between peaks from ten levels toward seven. It protects the difficulty floor.

Steinhoff advocates an early loss to demonstrate challenge. He also discusses pacing content and paid assistance in the context of a free-to-play game. In an original design, expose a credible challenge early, keep the rules honest and observe whether people voluntarily try again. A commercial objective from this talk need not be a goal in the user's game.

[Pages 34–50](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=34) connect frustration to retry behavior. Preserve specific complaints as hypotheses. Compare them with the rate of close finishes, the cost of another attempt and where people stop. Page 49 proposes a cutoff. At about 08:00 the speaker explains why the cutoff should change when play is very short or retries are rationed. See [measurement](measurement.md).

### Separate scanning from strategy | 08:36 to 10:55

[Pages 51–71](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=51) show one board repeatedly. It teaches a useful review technique. First show a player the unmarked state. Ask what they noticed. Separately record which moves they seriously considered and what they chose. An obvious immediate score competes with a smaller setup for the next turn. A designer who enumerates every legal path without observing players can overestimate their real choices.

The team often wanted one strong answer and occasionally several. A game with a different action vocabulary may change this rhythm through route planning, future opportunities or competing objectives. Preserve room for players to feel clever without demanding a deep search on every turn.

### Identify what the player contributed | 10:55 to 18:58

[Pages 72–86](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=72) separate learnable judgments from chance events. Steinhoff gives five arguments for randomness. People seek patterns, they may attribute a loss to the draw, they may take credit for favorable outcomes, less practiced players retain a chance, and expert players sometimes slow down. These are hypotheses about engagement. Also look for the reverse effect, especially when failure consumes limited attempts.

A puzzle audience still expects meaningful mastery. Competition depends on confidence that performance matters. Evaluate the actual advantage of better decisions with matched seeds. Evaluate perceived agency separately with questions about which action caused the result. The percentages on page 86 describe the speaker's design preference. He does not specify a statistical estimator.

[Pages 87–113](https://media.gdcvault.com/GDC2014/Presentations/Florian_Steinhoff_Jelly_Splash_Puzzling.pdf#page=87) use a different swap puzzle as a teaching example. A last legal action far from the remaining objective starts a cascade that can reach it after the move counter hits zero. Three proposed effects are a memorable story, willingness to finish a difficult run and willingness to return for another attempt. Each is a separate behavior to test. In a new game, design a causal route for a surprise. Avoid a scripted rescue that makes the player's decision irrelevant.

## What the Q&A changes | Page 117

| Cue   | Practical qualification                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 19:15 | Starting a chain and predicting its entire outcome are different kinds of agency. Observe which one a player claims.                       |
| 20:01 | Comebacks depend on the mechanic, objective, barrier placement and reach of special effects. The speaker gives no required percentage.     |
| 21:07 | A remembered recovery may sustain retries. The talk offers no guarantee against abandonment after many failures.                           |
| 21:51 | The loss curve was an illustrative sketch informed by aggregate data, including people who bought help. Segment assistance in a new study. |
| 22:48 | Chance and limits on retries can leave players blaming the game. Look for resentment as well as relief.                                    |
| 23:43 | Compare attempts with level-specific exits and later returns before tuning. State the observation window.                                  |
| 24:13 | The team used random generation. Replaying fixed seeds is a diagnostic technique here, independent of a production seeding policy.         |

## Transfer test

Before importing any number, identify the analogous decision, available retries, attempt length and player population. If the analogy fails, keep the design question and define an appropriate local measurement. The [worked example](worked-example.md) shows one adaptation.
