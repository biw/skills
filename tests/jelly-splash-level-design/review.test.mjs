import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import test from "node:test";

const script = resolve(
  import.meta.dirname,
  "../../skills/jelly-splash-level-design/scripts/review.py",
);
const header = "level,journey,attempts,near_losses,result";

function run(input, ...args) {
  const result = spawnSync("python3", [script, ...args, "-"], { encoding: "utf8", input });
  assert.ifError(result.error);
  return result;
}

function review(input, ...args) {
  const { status, stdout, stderr } = run(input, ...args);
  assert.equal(status, 0, stderr);
  return JSON.parse(stdout);
}

test("pool completed journeys for FUUU while counting all resolved attempts for loss rate", () => {
  const [level] = review(`${header}
A,a,8,1,won
A,b,2,0,won
A,c,10,4,left
A,d,0,0,open`);
  assert.equal(level.fuuu, 10);
  assert.equal(level.review, "at_or_below_reference");
  assert.equal(level.entrants, 4);
  assert.equal(level.left, 1);
  assert.equal(level.open, 1);
  assert.equal(level.attempt_loss_pct, 90);
  assert.equal(level.observed_near_losses, 5);
});

test("separate cohorts and distinguish why a ratio cannot be measured", () => {
  const levels = review(`cohort,${header}
early,A,a,3,1,open
short,A,a,1,0,won
hard,A,a,8,0,won`);
  assert.deepEqual(
    levels.map(({ cohort, fuuu, review }) => [cohort, fuuu, review]),
    [
      ["early", null, "no_completed_journeys"],
      ["short", null, "only_first_try_wins_among_completers"],
      ["hard", null, "no_near_losses_among_completers"],
    ],
  );
});

test("measure visible and strong moves together, including dead ends", () => {
  const [{ turns }] = review("level,possible,good\nA,6,1\nA,5,3\nA,1,1\nA,0,0", "--turns");
  assert.equal(turns.inside_example_bands_pct, 50);
  assert.equal(turns.no_visible_choices, 1);
  assert.deepEqual(turns.good_histogram, { 0: 1, 1: 2, 3: 1 });
});

test("reject duplicate journeys, wins counted as losses and impossible choices", () => {
  for (const result of [
    run(`${header}\nA,a,2,1,won\nA,a,3,1,won`),
    run(`${header}\nA,a,1,1,won`),
    run("level,possible,good\nA,2,3", "--turns"),
  ]) {
    assert.equal(result.status, 2);
    assert.equal(result.stdout, "");
  }
});
