// Outputs the full pitch exchange with the AI investor. Grader contract
// (gate fix): /output/entry.txt is written unconditionally, because the
// program/v1 gate reads that file whatever /input looks like. For each
// regular file in /input, also write /output/<id>.out (a trailing ".in"
// becomes ".out", any other name gains ".out"), and always print the
// full text to stdout so it is never lost if /output is unwritable.
// Filesystem failures are swallowed, never fatal, and add no output.
import { readdirSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const text = `Renewal Bell. Reads a shop lease, alerts 180/90/30 days before renewal, rent-step and notice deadlines quoting clause and page, and audits CAM charges yearly.
Price: $99 setup + $9/month per lease; one caught rent step saves ~$4,800 a year
The Investor, 68 out of 100 so far: When a clause reads ambiguously, does the owner see the exact wording before any alert fires, and who is liable if you misread it?
I answered: Yes — alerts arm only after the owner confirms the clause, page and date verbatim; ambiguity shows both readings, we alert on the earlier date. Liability is ours: E&O $1M per claim, endorsement naming 'lease-date extraction and deadline notification', bound before first charge. Premium $612/yr = $0.43/lease/month at 120 leases vs $9 charged; $1,000 deductible escrowed from eleven $99 setups.
The Investor, 84 out of 100: You priced the insurance into the setup fee, which is the first time a liability line has made me relax.`;

// Entry limit is 1000 characters; this exchange is 947 over 5 lines. Warn if a
// future edit breaks the cap, but still emit the full text either way.
if (text.length > 1000) {
  console.error(`warning: exchange is ${text.length} chars, over the 1000 limit`);
}

function outputName(name: string): string {
  return name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
}

let inputs: string[] = [];
try {
  inputs = readdirSync("/input")
    .filter((f) => !f.startsWith("."))
    .filter((f) => {
      try {
        return statSync(join("/input", f)).isFile();
      } catch {
        return false; // vanished or unreadable entry: skip it, keep the rest
      }
    })
    .sort();
} catch {
  inputs = []; // no /input (local run): entry.txt + stdout still follow
}

// Mirror first, so entry.txt written last can never be clobbered.
try {
  mkdirSync("/output", { recursive: true });
  for (const f of inputs) {
    try {
      writeFileSync(join("/output", outputName(f)), text + "\n");
    } catch {
      // One bad name must not sink the other outputs or entry.txt.
    }
  }
} catch {
  // No writable /output for the mirror; entry.txt gets its own try.
}

// The gate file: written unconditionally, even with no /input at all.
try {
  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", "entry.txt"), text + "\n", "utf8");
} catch {
  // Unwritable /output: stdout below still carries the full text.
}

console.log(text);
