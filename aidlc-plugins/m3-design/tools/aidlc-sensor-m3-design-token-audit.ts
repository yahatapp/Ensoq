// aidlc-sensor-m3-design-token-audit.ts — ADVISORY M3 design token & contrast sensor (m3-design plugin).
//
// Reads m3-design-token-audit-summary.json produced by `pnpm run tokens:audit -- --report <file>`
// and reports hardcoded color/token violations and WCAG 2.1 AA contrast failures.
// Self-contained: no import of framework aidlc-lib.
import { existsSync, readFileSync } from "node:fs";

const errorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));

interface Result {
  pass: boolean;
  findings_count: number;
  hardcoded_color_violations: number;
  contrast_failures: number;
}

interface Flags {
  stage?: string;
  outputPath?: string;
}

function parseFlags(argv: string[]): Flags {
  const out: Flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--stage") out.stage = argv[++i];
    else if (argv[i] === "--output-path") out.outputPath = argv[++i];
  }
  return out;
}

function fail(msg: string): never {
  process.stderr.write(`aidlc-sensor-m3-design-token-audit: ${msg}\n`);
  process.exit(1);
}

function passThrough(): never {
  const res: Result = {
    pass: true,
    findings_count: 0,
    hardcoded_color_violations: 0,
    contrast_failures: 0,
  };
  process.stdout.write(`${JSON.stringify(res)}\n`);
  process.exit(0);
}

export function main(argv: string[]): void {
  const flags = parseFlags(argv);
  if (!flags.outputPath) fail("--output-path is required");
  if (!flags.outputPath.endsWith("m3-design-token-audit-summary.json")) passThrough();
  if (!existsSync(flags.outputPath)) passThrough();

  let parsed: {
    hardcoded_color_violations?: number;
    contrast_failures?: number;
    hardcoded_spacing_violations?: number;
    schema_errors?: number;
    findings_count?: number;
  };
  try {
    parsed = JSON.parse(readFileSync(flags.outputPath, "utf-8"));
  } catch (err) {
    fail(`failed to parse token audit JSON ${flags.outputPath}: ${errorMessage(err)}`);
  }

  const hardcoded_color_violations =
    typeof parsed.hardcoded_color_violations === "number" ? parsed.hardcoded_color_violations : 0;
  const contrast_failures =
    typeof parsed.contrast_failures === "number" ? parsed.contrast_failures : 0;
  const extra_findings =
    (typeof parsed.hardcoded_spacing_violations === "number" ? parsed.hardcoded_spacing_violations : 0) +
    (typeof parsed.schema_errors === "number" ? parsed.schema_errors : 0);

  const computedFindings = hardcoded_color_violations + contrast_failures + extra_findings;
  const findings_count =
    typeof parsed.findings_count === "number"
      ? Math.max(parsed.findings_count, computedFindings)
      : computedFindings;

  const result: Result = {
    pass: findings_count === 0,
    findings_count,
    hardcoded_color_violations,
    contrast_failures,
  };

  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (import.meta.main) {
  main(process.argv.slice(2));
}
