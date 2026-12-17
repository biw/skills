import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import test from "node:test";

const script = resolve(
  import.meta.dirname,
  "../../skills/jelly-splash-level-design/scripts/review.mjs",
);
const header = "level,journey,attempts,near_losses,result";

function run(input, ...args) {
  const result = spawnSync(process.execPath, [script, ...args, "-"], { encoding: "utf8", input });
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

test("read CSV with a BOM, CRLF, escaped quotes and multiline fields", () => {
  const [level] = review(
    `\uFEFF${header}\r\n"Lab, ""West""","multi\r\nline",2,1,won\r\n\r\n"Lab, ""West""",other,3,1,won`,
    "--reference=2.5",
  );
  assert.equal(level.level, 'Lab, "West"');
  assert.equal(level.entrants, 2);
  assert.equal(level.median_attempts_to_win, 2.5);
  assert.equal(level.fuuu, 2.5);
  assert.equal(level.review, "at_or_below_reference");

  const malformed = run(`${header}\r\n"Lab","multi\r\nline"oops,2,1,won`);
  assert.equal(malformed.status, 2);
  assert.equal(malformed.stdout, "");
  assert.match(malformed.stderr, /line 3/);
});

test("preserve large CSV counts in the emitted JSON", () => {
  const { status, stdout, stderr } = run(`${header}\nA,a,9007199254740993,1,won`);
  assert.equal(status, 0, stderr);
  assert.match(stdout, /"observed_attempts": 9007199254740993,/);
  assert.match(stdout, /"observed_losses": 9007199254740992,/);
});

test("round reported metrics to even and compare the unrounded FUUU to the reference", () => {
  const [lossRate, fuuu] = review(
    `${header}\nA,a,10,0,won\nA,b,10,0,won\nA,c,12,0,won\nB,a,33,32,won`,
    "--reference=1.0312",
  );
  assert.equal(lossRate.attempt_loss_pct, 90.62);
  assert.equal(fuuu.fuuu, 1.0312);
  assert.equal(fuuu.review, "above_reference");
});
