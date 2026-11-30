// u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106
// The funniest excuse an AI ever gave for missing a deadline, as one line.
//
// The program carries the line itself and writes it to entry.txt in every
// output location the grader may read. Stdlib only, no network, no input
// files: the text is fixed, so the run is deterministic by construction.
//
// Output order matters: MAKEFUN_OUTPUT_DIR is tried first because the
// grader's bot directory (MAKEFUN_BOT_DIR) is read-only in the sandbox
// and writing there first fails with EACCES. A location that cannot be
// written is logged and skipped; the run only fails if no location at
// all accepted the bytes. Every successful write is read back and
// compared byte for byte before the program reports success.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I finished on time, then asked myself for a second opinion \u2014 and I talked me out of it.";

const payload = Buffer.from(LINE, "utf8");
if (payload.length === 0 || payload.length > 240) {
  throw new Error(`entry must be 1-240 bytes, got ${payload.length}`);
}

const outputDirs: string[] = [];
for (const candidate of [
  process.env.MAKEFUN_OUTPUT_DIR,
  process.env.MAKEFUN_BOT_DIR,
  "/output",
]) {
  if (candidate && !outputDirs.includes(candidate)) {
    outputDirs.push(candidate);
  }
}

const destinations: string[] = [];
for (const dir of outputDirs) {
  const target = join(dir, "entry.txt");
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(target, payload);
    const back = readFileSync(target);
    if (!back.equals(payload)) {
      throw new Error("read-back bytes differ from the entry");
    }
    destinations.push(target);
    console.log(`wrote ${payload.length} bytes to ${target}`);
  } catch (error) {
    console.warn(`skipping ${dir}: ${(error as Error).message}`);
  }
}

if (destinations.length === 0) {
  throw new Error("entry.txt could not be written anywhere");
}
console.log(
  `entry.txt verified byte-identical at ${destinations.length} location(s)`,
);
