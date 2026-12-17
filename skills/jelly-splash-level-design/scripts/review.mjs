#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const usage = `Usage: node review.mjs [journeys.csv] [--turns boards.csv] [--reference 10]

Report local Jelly Splash case-study metrics as JSON.

  journeys.csv       First-win journey CSV, or - for stdin
  --turns <path>      Sampled board CSV, or - for stdin
  --reference <n>     Flag FUUU strictly above this value (default: 10)
  -h, --help          Show this help
`;

function* csvRecords(input, path) {
  let cells = [];
  let cell = "";
  let state = "bare";
  let line = 1;

  for (let index = 0; index < input.length; index += 1) {
    let char = input[index];
    const newline = char === "\n" || char === "\r";
    if (char === "\r" && input[index + 1] === "\n") {
      char = "\r\n";
      index += 1;
    }

    if (state === "quoted") {
      if (char === '"' && input[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        state = "closed";
      } else {
        cell += char;
        if (newline) line += 1;
      }
      continue;
    }

    if (newline) {
      if (cells.length || cell || state === "closed") cells.push(cell);
      yield { cells, line };
      cells = [];
      cell = "";
      state = "bare";
      line += 1;
    } else if (char === ",") {
      cells.push(cell);
      cell = "";
      state = "bare";
    } else if (state === "closed") {
      throw new Error(`${path} line ${line} has unexpected text after a closing quote`);
    } else if (char === '"' && cell === "") {
      state = "quoted";
    } else {
      cell += char;
    }
  }

  if (state === "quoted") throw new Error(`${path} line ${line} has an unterminated quote`);
  if (cells.length || cell || state === "closed") yield { cells: [...cells, cell], line };
}

function* readCsv(path, required) {
  const input = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(path === "-" ? 0 : path),
  );
  const records = csvRecords(input, path);
  const fields = records.next().value?.cells ?? [];
  if (new Set(fields).size !== fields.length) throw new Error(`${path} has duplicate columns`);
  const missing = required.filter((field) => !fields.includes(field)).sort();
  if (missing.length) throw new Error(`${path} needs columns ${missing.join(", ")}`);

  for (const { cells, line } of records) {
    if (!cells.length) continue;
    const ref = `${path} line ${line}`;
    if (cells.length !== fields.length) throw new Error(`${ref} has the wrong number of cells`);
    const row = Object.fromEntries(fields.map((field, index) => [field, cells[index].trim()]));
    if (required.some((field) => !row[field])) {
      throw new Error(`${ref} has a blank required cell`);
    }
    yield { ref, row };
  }
}

function decimalDigit(digit) {
  const codePoint = digit.codePointAt(0);
  let start = codePoint;
  // Unicode decimal digits are encoded in runs of ten, beginning with zero.
  while (/^\p{Decimal_Number}$/u.test(String.fromCodePoint(start - 1))) start -= 1;
  return (codePoint - start) % 10;
}

function readCount(row, field, ref) {
  const value = row[field];
  if (/^[0-9]+$/.test(value)) return BigInt(value);
  if (/^\p{Decimal_Number}+$/u.test(value)) return BigInt(Array.from(value, decimalDigit).join(""));
  throw new Error(`${ref} needs a nonnegative integer in ${field}`);
}

function groupFor(groups, row) {
  const identity = { build: row.build ?? "", cohort: row.cohort ?? "", level: row.level };
  const key = JSON.stringify(identity);
  if (!groups.has(key)) {
    groups.set(key, {
      identity,
      journeys: new Set(),
      results: { won: 0, left: 0, open: 0 },
      wins: [],
      completedNearLosses: 0n,
      allAttempts: 0n,
      allNearLosses: 0n,
      turns: [],
      role: "",
    });
  }
  return groups.get(key);
}

function collectJourneys(groups, path) {
  for (const { ref, row } of readCsv(path, [
    "level",
    "journey",
    "attempts",
    "near_losses",
    "result",
  ])) {
    const group = groupFor(groups, row);
    if (group.journeys.has(row.journey)) {
      throw new Error(`${ref} repeats a journey in the same group`);
    }
    group.journeys.add(row.journey);

    const result = row.result.toLowerCase();
    const role = row.role?.toLowerCase();
    if (role && !["relief", "buildup", "blocker"].includes(role)) {
      throw new Error(`${ref} needs relief, buildup or blocker`);
    }
    if (role && group.role && role !== group.role) {
      throw new Error(`${ref} conflicts with this level’s intended role`);
    }
    if (!Object.hasOwn(group.results, result)) throw new Error(`${ref} needs won, left or open`);

    const attempts = readCount(row, "attempts", ref);
    const nearLosses = readCount(row, "near_losses", ref);
    const won = result === "won";
    if (nearLosses > attempts - BigInt(won)) {
      throw new Error(`${ref} has too many near losses or no winning attempt`);
    }
    group.role = role || group.role;
    group.results[result] += 1;
    group.allAttempts += attempts;
    group.allNearLosses += nearLosses;
    if (won) {
      group.wins.push(attempts);
      group.completedNearLosses += nearLosses;
    }
  }
}

function collectTurns(groups, path) {
  for (const { ref, row } of readCsv(path, ["level", "possible", "good"])) {
    const possible = readCount(row, "possible", ref);
    const good = readCount(row, "good", ref);
    if (good > possible) throw new Error(`${ref} lists more good choices than possible choices`);
    groupFor(groups, row).turns.push({ possible, good });
  }
}

function compareCounts(a, b) {
  return Number(a > b) - Number(a < b);
}

function median(values) {
  if (!values.length) return null;
  const sorted = values.toSorted(compareCounts);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2) return sorted[middle];
  const middleSum = sorted[middle - 1] + sorted[middle];
  if (middleSum % 2n) return JSON.rawJSON(`${middleSum / 2n}.5`);
  return middleSum / 2n;
}

function divide(numerator, denominator) {
  const whole = numerator / denominator;
  // Convert the ratio after dividing so large counts retain their precision.
  const precision = 20;
  const fraction = ((numerator % denominator) * 10n ** BigInt(precision)) / denominator;
  const value = Number(`${whole}.${String(fraction).padStart(precision, "0")}`);
  if (!Number.isFinite(value)) throw new Error("Calculated ratio is too large");
  return value;
}

function round(value, places) {
  // Exact halfway values occur at odd multiples of 1 / 2^(places + 1).
  // Round to the even decimal digit, matching the analyzer's existing output.
  const halfway = value * 2 ** (places + 1);
  if (Number.isSafeInteger(halfway) && halfway % 4 === 1) {
    return Number(value.toFixed(places + 1).slice(0, -1));
  }
  return Number(value.toFixed(places));
}

function percent(numerator, denominator) {
  return denominator ? round(divide(100n * numerator, denominator), 2) : null;
}

function reviewFlag(won, firstTryWins, ratio, reference) {
  if (!won) return "no_completed_journeys";
  if (firstTryWins === won) return "only_first_try_wins_among_completers";
  if (ratio === null) return "no_near_losses_among_completers";
  return ratio > reference ? "above_reference" : "at_or_below_reference";
}

function journeyReport(group, reference) {
  const { journeys, results, wins, allAttempts, allNearLosses, completedNearLosses, role } = group;
  const losses = allAttempts - BigInt(wins.length);
  const completedAttempts = wins.reduce((total, attempts) => total + attempts, 0n);
  const firstTryWins = wins.filter((attempts) => attempts === 1n).length;
  const ratio = completedNearLosses ? divide(completedAttempts, completedNearLosses) : null;
  return {
    intended_role: role || null,
    entrants: journeys.size,
    won: results.won,
    left: results.left,
    open: results.open,
    first_try_wins: firstTryWins,
    median_attempts_to_win: median(wins),
    observed_attempts: allAttempts,
    observed_losses: losses,
    attempt_loss_pct: percent(losses, allAttempts),
    observed_near_losses: allNearLosses,
    through_first_win_attempts: completedAttempts,
    through_first_win_near_losses: completedNearLosses,
    fuuu: ratio === null ? null : round(ratio, 4),
    reference,
    review: reviewFlag(results.won, firstTryWins, ratio, reference),
  };
}

function histogram(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return Object.fromEntries([...counts].sort(([a], [b]) => compareCounts(a, b)));
}

function turnReport(turns) {
  const possible = histogram(turns.map((turn) => turn.possible));
  const good = histogram(turns.map((turn) => turn.good));
  const insideBands = turns.filter(
    (turn) => turn.possible >= 3n && turn.possible <= 7n && turn.good >= 1n && turn.good <= 3n,
  ).length;
  return {
    sampled: turns.length,
    possible_histogram: possible,
    good_histogram: good,
    no_visible_choices: possible[0] ?? 0,
    one_good_choice: good[1] ?? 0,
    three_good_choices: good[3] ?? 0,
    inside_example_bands_pct: percent(BigInt(insideBands), BigInt(turns.length)),
  };
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      turns: { type: "string" },
      reference: { type: "string", default: "10" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    process.stdout.write(usage);
    return;
  }

  const [journeys] = positionals;
  const { turns } = values;
  if (positionals.length > 1) throw new Error("Provide at most one journey CSV");
  if ((!journeys && !turns) || (journeys === "-" && turns === "-")) {
    throw new Error("Provide at least one CSV and use stdin at most once");
  }
  const reference = Number(values.reference);
  const numericReference = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  if (
    !numericReference.test(values.reference.trim()) ||
    !Number.isFinite(reference) ||
    reference <= 0
  ) {
    throw new Error("Reference must be finite and positive");
  }

  const groups = new Map();
  if (journeys) collectJourneys(groups, journeys);
  if (turns) collectTurns(groups, turns);
  if (!groups.size) throw new Error("No records found");

  const output = [];
  for (const group of groups.values()) {
    const report = { ...group.identity };
    if (group.journeys.size) Object.assign(report, journeyReport(group, reference));
    if (group.turns.length) report.turns = turnReport(group.turns);
    output.push(report);
  }
  const json = JSON.stringify(
    output,
    (_key, value) => (typeof value === "bigint" ? JSON.rawJSON(String(value)) : value),
    2,
  );
  console.log(json);
}

try {
  main();
} catch (error) {
  console.error(`review.mjs: ${error.message}`);
  process.exitCode = 2;
}
