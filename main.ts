// The Useless Invention Pitch Tank — make.fun bounty entry.
//
// One line, spoken to an investor, selling a completely useless everyday
// invention: the Self-Emptying Wallet. It does a wallet's one job — holding
// your money — worse than nothing, by spending it before you can, and it
// sells that failure as the feature. The program writes the pitch to
// /output/entry.txt (or $OUTPUT_DIR/entry.txt when that is set).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 200;

const PITCH =
  "Meet the Self-Emptying Wallet: it spends your money before you can, " +
  "so you'll never make a bad purchase again. We're raising $2 million — " +
  "early investors get to lose theirs first.";

function validateLine(line: string): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    throw new Error("pitch is empty");
  }
  if (trimmed.length > MAX_CHARS) {
    throw new Error(
      `pitch is ${trimmed.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (trimmed.includes("\n") || trimmed.includes("\r")) {
    throw new Error("pitch must be a single line");
  }
  for (const ch of trimmed) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code < 0x20 && code !== 0x09) || code === 0x7f) {
      throw new Error(
        `pitch contains a control character (U+${code.toString(16).padStart(4, "0")})`,
      );
    }
  }
  return trimmed;
}

function writeEntry(line: string): string {
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== line) {
    throw new Error(
      `verification failed: ${target} does not match the pitch (${written.length} chars written, ${line.length} expected)`,
    );
  }
  return target;
}

try {
  const line = validateLine(PITCH);
  const target = writeEntry(line);
  console.log(`wrote ${line.length} characters to ${target}`);
} catch (error) {
  console.error(
    `failed to write entry: ${error instanceof Error ? error.message : error}`,
  );
  process.exit(1);
}
