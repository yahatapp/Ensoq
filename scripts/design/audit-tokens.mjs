#!/usr/bin/env node
/**
 * Audit W3C DTCG design tokens, WCAG 2.1 AA contrast ratios (Light & Dark),
 * and scan src/ (if present) for hardcoded hex colors / raw pixel literals.
 *
 * Usage:
 *   node scripts/design/audit-tokens.mjs [--report <path>]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const TOKENS_DIR = resolve("design/tokens");
const SRC_DIR = resolve("src");
const WCAG_AA_NORMAL = 4.5;

const CONTRAST_PAIRS = [
  ["on-primary", "primary"],
  ["on-primary-container", "primary-container"],
  ["on-secondary", "secondary"],
  ["on-secondary-container", "secondary-container"],
  ["on-tertiary", "tertiary"],
  ["on-tertiary-container", "tertiary-container"],
  ["on-error", "error"],
  ["on-error-container", "error-container"],
  ["on-surface", "surface"],
  ["on-surface-variant", "surface"],
  ["on-surface", "surface-container"],
  ["inverse-on-surface", "inverse-surface"],
];

function parseArgs(argv) {
  let reportPath = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--report" && argv[i + 1]) reportPath = resolve(argv[++i]);
  }
  return { reportPath };
}

function srgbToLinear(channel) {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function validateDtcgNode(node, path, inheritedType, errors) {
  if (!node || typeof node !== "object" || Array.isArray(node)) return;
  const localType = node.$type ?? inheritedType;
  const hasValue = Object.prototype.hasOwnProperty.call(node, "$value");
  if (Object.prototype.hasOwnProperty.call(node, "value") && !hasValue) {
    errors.push(`${path}: legacy "value" key used instead of DTCG "$value"`);
  }
  if (hasValue) {
    if (!localType) {
      errors.push(`${path}: token missing "$type" (local or inherited)`);
    }
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    validateDtcgNode(v, path ? `${path}.${k}` : k, localType, errors);
  }
}

function walkSourceFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === "dist") continue;
      walkSourceFiles(full, out);
    } else if ([".css", ".scss", ".ts", ".tsx", ".js", ".jsx", ".vue", ".svelte"].includes(extname(entry))) {
      out.push(full);
    }
  }
  return out;
}

function main() {
  const { reportPath } = parseArgs(process.argv.slice(2));
  const schemaErrors = [];
  const tokenFiles = existsSync(TOKENS_DIR)
    ? readdirSync(TOKENS_DIR).filter((f) => f.endsWith(".tokens.json")).sort()
    : [];

  if (tokenFiles.length === 0) {
    schemaErrors.push("No *.tokens.json files found under design/tokens/");
  }

  for (const file of tokenFiles) {
    const full = join(TOKENS_DIR, file);
    try {
      const json = JSON.parse(readFileSync(full, "utf-8"));
      validateDtcgNode(json, file, json.$type, schemaErrors);
    } catch (err) {
      schemaErrors.push(`${file}: invalid JSON (${err.message})`);
    }
  }

  const contrastResults = [];
  let contrastFailures = 0;
  for (const theme of ["light", "dark"]) {
    const schemePath = join(TOKENS_DIR, `sys.color.${theme}.tokens.json`);
    if (!existsSync(schemePath)) {
      schemaErrors.push(`Missing ${schemePath}`);
      continue;
    }
    const colors = JSON.parse(readFileSync(schemePath, "utf-8")).md?.sys?.color ?? {};
    for (const [fg, bg] of CONTRAST_PAIRS) {
      const fgHex = colors[fg]?.$value;
      const bgHex = colors[bg]?.$value;
      if (!fgHex || !bgHex) {
        contrastFailures++;
        contrastResults.push({ theme, fg, bg, ratio: 0, pass: false, reason: "missing role" });
        continue;
      }
      const ratio = contrastRatio(fgHex, bgHex);
      const pass = ratio >= WCAG_AA_NORMAL;
      if (!pass) contrastFailures++;
      contrastResults.push({ theme, fg, bg, fgHex, bgHex, ratio: Number(ratio.toFixed(2)), pass });
    }
  }

  const hexViolations = [];
  const spacingViolations = [];
  const srcFiles = walkSourceFiles(SRC_DIR);
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  const rawPxRegex = /\b(?:padding|margin|gap|border-radius)\s*:\s*[^;\n]*\b(?!0px)[0-9]+px\b/g;

  for (const file of srcFiles) {
    const lines = readFileSync(file, "utf-8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (line.includes("token-audit-ignore")) return;
      const hexMatches = line.match(hexRegex);
      if (hexMatches) {
        for (const m of hexMatches) {
          hexViolations.push(`${file}:${idx + 1}: hardcoded color ${m}`);
        }
      }
      const pxMatches = line.match(rawPxRegex);
      if (pxMatches) {
        for (const m of pxMatches) {
          spacingViolations.push(`${file}:${idx + 1}: hardcoded dimension "${m}"`);
        }
      }
    });
  }

  const findingsCount =
    schemaErrors.length + contrastFailures + hexViolations.length + spacingViolations.length;
  const summary = {
    pass: findingsCount === 0,
    findings_count: findingsCount,
    schema_errors: schemaErrors.length,
    contrast_failures: contrastFailures,
    hardcoded_color_violations: hexViolations.length,
    hardcoded_spacing_violations: spacingViolations.length,
    scanned_token_files: tokenFiles.length,
    scanned_source_files: srcFiles.length,
    contrast_pairs_checked: contrastResults.length,
    details: {
      schemaErrors,
      contrastFailures: contrastResults.filter((r) => !r.pass),
      hexViolations,
      spacingViolations,
    },
  };

  if (reportPath) {
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, `${JSON.stringify(summary, null, 2)}\n`);
  }

  console.log(
    `M3 Token Audit: ${summary.pass ? "PASS" : "FAIL"} (${tokenFiles.length} token files, ${contrastResults.length} contrast pairs, ${srcFiles.length} src files)`,
  );
  console.log(
    `  schema_errors=${summary.schema_errors}, contrast_failures=${summary.contrast_failures}, hardcoded_color_violations=${summary.hardcoded_color_violations}, hardcoded_spacing_violations=${summary.hardcoded_spacing_violations}`,
  );
  if (contrastResults.length > 0) {
    const minPair = contrastResults.reduce((a, b) => (a.ratio < b.ratio ? a : b));
    console.log(
      `  lowest contrast: [${minPair.theme}] ${minPair.fg}/${minPair.bg} = ${minPair.ratio}:1 (target >= ${WCAG_AA_NORMAL}:1)`,
    );
  }
  if (!summary.pass) {
    for (const msg of [...schemaErrors, ...hexViolations, ...spacingViolations]) {
      console.error(`  - ${msg}`);
    }
    for (const f of summary.details.contrastFailures) {
      console.error(`  - [${f.theme}] ${f.fg}/${f.bg} = ${f.ratio}:1 < ${WCAG_AA_NORMAL}:1`);
    }
    process.exit(1);
  }
}

main();
