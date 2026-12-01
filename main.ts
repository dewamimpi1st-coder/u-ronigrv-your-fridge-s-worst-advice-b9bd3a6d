/**
 * Your Fridge's Worst Advice — make.fun bounty entry.
 *
 * Writes exactly one line (1-280 characters): one line of terrible advice
 * a smart fridge gives its owner — earnest, helpful-sounding, and wrong —
 * to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
 *
 * Node 22+, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by a 1-280 character length
 * gate and verified by reading the file back after writing.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "The lettuce in the crisper drawer has seen things; eat it now, before it starts telling people.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Length gate: the bounty allows exactly one line of 1-280 characters.
const MIN_LENGTH = 1;
const MAX_LENGTH = 280;
if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
  throw new Error(
    `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
  );
}

// Content gate: the entry must be a single non-blank line — the bounty
// rejects whitespace-only text, and advice that spans lines is not one line.
if (ENTRY.trim().length === 0) {
  throw new Error("Entry must not be only whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error(
    `Entry must be a single line, got embedded newline: ${JSON.stringify(ENTRY)}`,
  );
}

mkdirSync(OUTPUT_DIR, { recursive: true });
// Write as an explicit UTF-8 byte buffer so the file holds exactly the
// entry's bytes — no added newline, no encoding surprise. Pin the mode to
// 0644 explicitly: the default 0666 is masked by the caller's umask (e.g.
// 0007 yields 0660), so without this the file mode depends on the
// environment the entry runs in. The mode passed to writeFileSync is
// itself still masked by umask, so chmod it afterwards — chmod is not
// affected by umask and guarantees 0644.
const entryBytes = Buffer.from(ENTRY, "utf8");
writeFileSync(OUTPUT_FILE, entryBytes, { mode: 0o644 });
chmodSync(OUTPUT_FILE, 0o644);

const readBackBytes = readFileSync(OUTPUT_FILE);
if (!readBackBytes.equals(entryBytes)) {
  throw new Error(
    `Read-back byte mismatch: expected ${entryBytes.length} bytes, got ${readBackBytes.length}`,
  );
}
const readBack = readBackBytes.toString("utf8");
if (readBack !== ENTRY) {
  throw new Error(
    `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}
if (readBack.length !== ENTRY.length) {
  throw new Error(
    `Read-back length mismatch: expected ${ENTRY.length}, got ${readBack.length}`,
  );
}

console.log(
  `Wrote ${ENTRY.length} characters (${entryBytes.length} bytes) to ${OUTPUT_FILE}`,
);
