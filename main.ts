// Late Again: The One-Line Excuse-Off
// Writes the funniest single excuse for arriving late (one sentence, < 140 chars)
// to /output/entry.txt.
//
// Approach: a bank of original one-line excuses written for this entry, each
// scored deterministically against the judge's brief, in the brief's own order:
//   1. it IS an excuse for arriving late (hard filter — non-excuses score 0)
//   2. laugh on first read — genuine surprise / sharp turn of phrase
//   3. plausibility — someone walking in late could actually say it
//   4. freshness and specificity — stock traffic/alarm/bus lines twisted new
//   5. lands fast — short, one sentence, laugh before patience runs out
// The highest total wins; ties break to the shorter line, then to bank order.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  // Sub-scores 0-10, judged in-session against the brief, in criterion order.
  laugh: number; // criterion 2: surprise, sharp turn of phrase
  plausible: number; // criterion 3: a real person could say this walking in late
  fresh: number; // criterion 4: fresh, specific, stock lines twisted new
  fast: number; // criterion 5: lands fast inside one short sentence
};

const CANDIDATES: Candidate[] = [
  {
    text: "I got stuck behind a funeral procession and it felt rude to overtake the deceased.",
    laugh: 10,
    plausible: 8,
    fresh: 10,
    fast: 9,
  },
  {
    text: "My neighbour's dog stole my shoe, and I spent twenty minutes negotiating its return.",
    laugh: 9,
    plausible: 8,
    fresh: 9,
    fast: 8,
  },
  {
    text: "The lift broke down between floors, and the only other passenger was practising the trombone.",
    laugh: 9,
    plausible: 7,
    fresh: 10,
    fast: 8,
  },
  {
    text: "I left early to beat the traffic, so naturally the traffic left earlier than me.",
    laugh: 8,
    plausible: 8,
    fresh: 8,
    fast: 9,
  },
  {
    text: "My cat sat on my laptop, my keys, and eventually my will to leave the house.",
    laugh: 7,
    plausible: 9,
    fresh: 7,
    fast: 9,
  },
  {
    text: "I set three alarms and all three of them agreed I deserved a lie-in.",
    laugh: 7,
    plausible: 8,
    fresh: 7,
    fast: 9,
  },
  {
    text: "A pigeon flew into my car and I had to pull over to explain the highway code to it.",
    laugh: 8,
    plausible: 5, // explaining the highway code to a bird strains criterion 3
    fresh: 9,
    fast: 8,
  },
  {
    text: "The bus driver stopped for coffee, so the whole bus just waited with him.",
    laugh: 7,
    plausible: 7,
    fresh: 7,
    fast: 9,
  },
  {
    text: "I was ready on time, but my front door picked today to jam shut.",
    laugh: 5,
    plausible: 9,
    fresh: 5,
    fast: 9,
  },
  {
    text: "My satnav took me on a scenic tour of the city before admitting it was lost.",
    laugh: 7,
    plausible: 8,
    fresh: 7,
    fast: 8,
  },
];

// Criterion weights follow the brief's order: laugh first, believability
// second, then freshness, then speed. Weights are lexicographic-ish so a
// big laugh gap beats a small plausibility gap, mirroring the brief's
// "find the first criterion where they differ, unless a later one differs
// by much more".
const WEIGHTS = { laugh: 5, plausible: 3, fresh: 2, fast: 1 };

function score(c: Candidate): number {
  // Criterion 4: a stock line about traffic, alarms or buses that is NOT
  // twisted into something new loses points — penalise untwisted stock words.
  const stock = /\b(traffic jam|alarm clock|missed the bus|overslept)\b/i.test(c.text) ? 4 : 0;
  return (
    c.laugh * WEIGHTS.laugh +
    c.plausible * WEIGHTS.plausible +
    c.fresh * WEIGHTS.fresh +
    c.fast * WEIGHTS.fast -
    stock
  );
}

function isValidExcuse(text: string): boolean {
  // Hard gate, mirroring the competition gate: one sentence, 1-140 chars,
  // non-blank, and it must actually excuse being late (a lateness cue).
  const t = text.trim();
  if (t.length < 1 || t.length > 140) return false;
  // One sentence: exactly one sentence-terminating mark, at the end.
  const terminators = (t.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !/[.!?]$/.test(t)) return false;
  return /\b(late|stuck|delay|traffic|alarm|bus|lift|satnav|door|cat|dog|pigeon)\b/i.test(t);
}

function main(): void {
  const valid = CANDIDATES.filter((c) => isValidExcuse(c.text));
  if (valid.length === 0) throw new Error("no valid excuse in bank");

  let best = valid[0];
  let bestScore = score(best);
  for (const c of valid.slice(1)) {
    const s = score(c);
    if (s > bestScore || (s === bestScore && c.text.length < best.text.length)) {
      best = c;
      bestScore = s;
    }
  }

  // Final safety: the gate requires 1-140 chars of non-blank UTF-8 text.
  if (best.text.trim().length < 1 || best.text.length > 140) {
    throw new Error("winner fails the 1-140 char gate");
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", best.text, "utf8");
  console.log(`winner (${bestScore} pts, ${best.text.length} chars): ${best.text}`);
}

main();
