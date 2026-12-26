// ai-investor-pitch — Renewal Bell
//
// The entry is a five-line pitch exchange with an AI investor:
//   1. The product: Renewal Bell reads a shop lease and alerts the
//      owner 180/90/30 days ahead of renewal, rent-step and notice
//      deadlines, quoting the clause and page, plus a yearly CAM
//      (common-area maintenance) charge audit.
//   2. The price: a $99 setup plus $9/month per lease, set against
//      the ~$4,800 a year one caught rent step saves.
//   3. The investor, at 68/100, asks the hard question: when a
//      clause is ambiguous, does the owner see the exact wording
//      before an alert fires, and who is liable for a misread?
//   4. The answer: alerts arm only after the owner confirms clause,
//      page and date verbatim; ambiguity shows both readings and
//      alerts on the earlier date. Liability sits with us — E&O
//      cover of $1M per claim with an endorsement naming the exact
//      activity, bound before the first charge. The $612/yr premium
//      works out to $0.43/lease/month at 120 leases against $9
//      charged, and the $1,000 deductible is escrowed from eleven
//      $99 setup fees ($1,089), so the risk is priced in, not hoped
//      away.
//   5. The investor moves to 84/100: pricing the insurance into the
//      setup fee is what made the liability line relaxing.
//
// Delivery contract: /output/entry.txt is written unconditionally,
// whatever /input looks like, and the same text goes to stdout.
// Every regular file in /input also gets a mirror in /output
// ("x.in" -> "x.out", any other name gains ".out"). Filesystem
// failures are swallowed so stdout always carries the pitch.

import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINES: string[] = [
  "Renewal Bell. Reads a shop lease, alerts 180/90/30 days before renewal, rent-step and notice deadlines quoting clause and page, and audits CAM charges yearly.",
  "Price: $99 setup + $9/month per lease; one caught rent step saves ~$4,800 a year",
  "The Investor, 68 out of 100 so far: When a clause reads ambiguously, does the owner see the exact wording before any alert fires, and who is liable if you misread it?",
  "I answered: Yes — alerts arm only after the owner confirms the clause, page and date verbatim; ambiguity shows both readings, we alert on the earlier date. Liability is ours: E&O $1M per claim, endorsement naming 'lease-date extraction and deadline notification', bound before first charge. Premium $612/yr = $0.43/lease/month at 120 leases vs $9 charged; $1,000 deductible escrowed from eleven $99 setups.",
  "The Investor, 84 out of 100: You priced the insurance into the setup fee, which is the first time a liability line has made me relax.",
];

const ENTRY: string = LINES.join("\n");

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

/** Map an input file name to its mirror name in /output. */
function outputNameFor(inputName: string): string {
  if (inputName.endsWith(".in")) {
    return inputName.slice(0, -".in".length) + ".out";
  }
  return inputName + ".out";
}

/** Regular, non-hidden files waiting in /input, in sorted order. */
function pendingInputs(): string[] {
  let names: string[];
  try {
    names = readdirSync(INPUT_DIR);
  } catch {
    return []; // No /input: entry.txt and stdout still follow.
  }
  return names
    .filter((name) => !name.startsWith("."))
    .filter((name) => {
      try {
        return statSync(join(INPUT_DIR, name)).isFile();
      } catch {
        return false; // Vanished mid-scan: skip it quietly.
      }
    })
    .sort();
}

/** Write the pitch once per input file (the mirror contract). */
function deliverMirrors(inputNames: string[]): void {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    return;
  }
  for (const name of inputNames) {
    try {
      writeFileSync(join(OUTPUT_DIR, outputNameFor(name)), ENTRY + "\n", "utf8");
    } catch {
      // One unwritable mirror should not sink the rest.
    }
  }
}

/** Write the gate file, unconditionally and independently. */
function writeEntryTxt(): void {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
    writeFileSync(join(OUTPUT_DIR, "entry.txt"), ENTRY + "\n", "utf8");
  } catch {
    // Unwritable /output: stdout below still carries the pitch.
  }
}

function main(): void {
  deliverMirrors(pendingInputs());
  // entry.txt last, so a mirrored partner can never clobber it.
  writeEntryTxt();
  console.log(ENTRY);
}

main();
