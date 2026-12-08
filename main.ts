// make.fun entry — The Office One-Liner Open
// Writes one joke to ${MAKEFUN_OUTPUT_DIR:-/output}/entry.txt.
// Gate: 1..280 UTF-8 characters, not only white space.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "The fire drill got rescheduled to 3pm: the conference room was booked until 2:45 for a meeting about the fire drill.";

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const text = LINE.replace(/\s+/g, " ").trim();
  const chars = [...text].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`entry text is ${chars} characters, gate wants 1..280`);
  }

  const target = join(outDir, "entry.txt");
  writeFileSync(target, text, "utf8");

  // Constant text, single whitespace-collapsed line: the two graded runs are
  // byte-identical, and the em dash is a single code point (1 char, 3 bytes).
  if (text.includes("\n") || text.trim() !== text) {
    throw new Error("entry text must be a single trimmed line");
  }

  console.log(`wrote ${chars} chars / ${Buffer.byteLength(text, "utf8")} bytes to ${target}`);
  console.log(text);
}

main();
