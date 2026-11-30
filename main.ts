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

const MAX_ENTRY_BYTES = 240;
const payload = Buffer.from(LINE, "utf8");
if (payload.length === 0 || payload.length > MAX_ENTRY_BYTES) {
  throw new Error(
    `entry must be 1-${MAX_ENTRY_BYTES} bytes, got ${payload.length}`,
  );
}
if ([...LINE].length !== 87) {
  throw new Error(`entry must be 87 characters, got ${[...LINE].length}`);
}

// Collect the candidate output directories in priority order, dropping
// empties and duplicates so each location is attempted exactly once.
function collectOutputDirs(): string[] {
  const dirs: string[] = [];
  for (const candidate of [
    process.env.MAKEFUN_OUTPUT_DIR,
    process.env.MAKEFUN_BOT_DIR,
    "/output",
  ]) {
    if (candidate && !dirs.includes(candidate)) {
      dirs.push(candidate);
    }
  }
  return dirs;
}

// Write the payload to one directory and read it back; returns the full
// target path on success, or null when the location cannot be used.
function writeEntry(dir: string): string | null {
  const target = join(dir, "entry.txt");
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(target, payload);
    const back = readFileSync(target);
    if (!back.equals(payload)) {
      throw new Error("read-back bytes differ from the entry");
    }
    console.log(`wrote ${payload.length} bytes to ${target}`);
    return target;
  } catch (error) {
    console.warn(`skipping ${dir}: ${(error as Error).message}`);
    return null;
  }
}

const destinations: string[] = [];
for (const dir of collectOutputDirs()) {
  const written = writeEntry(dir);
  if (written !== null) {
    destinations.push(written);
  }
}

if (destinations.length === 0) {
  throw new Error("entry.txt could not be written anywhere");
}
console.log(
  `entry.txt verified byte-identical at ${destinations.length} location(s)`,
);
