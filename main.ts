// Outputs the full pitch exchange with the AI investor. Grader contract: for
// each regular file in /input, write /output/<id>.out (a trailing ".in"
// becomes ".out", any other name gains ".out"); with no input files, or if
// /output is unwritable, fall back to stdout so the text is never lost.
import { readdirSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const text = `Renewal Bell. Reads a shop's lease and alerts 180/90/30 days before renewal-option, rent-step and notice deadlines, quoting the exact clause and page.
Who pays: Single-location restaurants, nail salons and bakeries on 3-10 year leases, no lawyer watching dates.
Price: $99 to set up one lease, then $9/month per lease
My job in it: Take leases by email tonight, extract each costly date twice, arm alerts only after owner confirms the quoted clause.
The Investor, 68 out of 100 so far: When an alert quotes the wrong clause, who pays the rent step, and does your insurance cover that exact mistake?
I answered: We do — no charging until E&O cover names lease-date extraction itself. Two extractions must agree and the owner confirms the clause, 180 days early. A slip: full refund plus a claim for the documented rent-step loss.
The Investor, 80 out of 100: You promise a refund and a claim for the rent loss, and I believe the refund more than the cover.`;

// Entry limit is 1000 characters; this exchange is 957. Warn on stderr if a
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
  inputs = []; // no /input (local run): stdout path below
}

if (inputs.length === 0) {
  console.log(text);
} else {
  let wrote = 0;
  try {
    mkdirSync("/output", { recursive: true });
    for (const f of inputs) {
      try {
        writeFileSync(join("/output", outputName(f)), text + "\n");
        wrote++;
      } catch {
        // One bad name must not sink the other outputs; stdout covers it.
        console.log(text);
      }
    }
  } catch {
    if (wrote === 0) console.log(text);
  }
}
