#!/usr/bin/env node
/**
 * Generate Material Design 3 W3C DTCG reference & semantic color tokens
 * from a single seed color using @material/material-color-utilities (HCT).
 *
 * Usage:
 *   node scripts/design/generate-m3-tokens.mjs [--seed "#3F624D"] [--scheme "neutral"] [--contrast 0.0]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  Hct,
  MaterialDynamicColors,
  SchemeContent,
  SchemeFidelity,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeTonalSpot,
  SchemeVibrant,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";

const DEFAULT_SEED = "#3F624D";
const DEFAULT_SCHEME = "neutral";
const DEFAULT_CONTRAST = 0.0;
const TONES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100];

const SCHEMES = {
  "tonal-spot": SchemeTonalSpot,
  neutral: SchemeNeutral,
  fidelity: SchemeFidelity,
  monochrome: SchemeMonochrome,
  content: SchemeContent,
  vibrant: SchemeVibrant,
};

function parseArgs(argv) {
  let seed = DEFAULT_SEED;
  let scheme = DEFAULT_SCHEME;
  let contrast = DEFAULT_CONTRAST;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--seed" && argv[i + 1]) seed = argv[++i];
    else if (argv[i] === "--scheme" && argv[i + 1]) scheme = argv[++i].toLowerCase();
    else if (argv[i] === "--contrast" && argv[i + 1]) contrast = Number(argv[++i]);
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(seed)) {
    throw new Error(`Invalid --seed hex color "${seed}". Expected #RRGGBB.`);
  }
  if (!SCHEMES[scheme]) {
    throw new Error(`Invalid --scheme "${scheme}". Expected one of: ${Object.keys(SCHEMES).join(", ")}.`);
  }
  if (!Number.isFinite(contrast) || contrast < -1 || contrast > 1) {
    throw new Error(`Invalid --contrast "${contrast}". Expected -1.0 to 1.0.`);
  }
  return { seed: seed.toUpperCase(), scheme, contrast };
}

function toKebab(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

const ROLE_NAMES = [
  "primary",
  "onPrimary",
  "primaryContainer",
  "onPrimaryContainer",
  "primaryFixed",
  "onPrimaryFixed",
  "primaryFixedDim",
  "onPrimaryFixedVariant",
  "secondary",
  "onSecondary",
  "secondaryContainer",
  "onSecondaryContainer",
  "secondaryFixed",
  "onSecondaryFixed",
  "secondaryFixedDim",
  "onSecondaryFixedVariant",
  "tertiary",
  "onTertiary",
  "tertiaryContainer",
  "onTertiaryContainer",
  "tertiaryFixed",
  "onTertiaryFixed",
  "tertiaryFixedDim",
  "onTertiaryFixedVariant",
  "error",
  "onError",
  "errorContainer",
  "onErrorContainer",
  "background",
  "onBackground",
  "surface",
  "onSurface",
  "surfaceVariant",
  "onSurfaceVariant",
  "surfaceDim",
  "surfaceBright",
  "surfaceContainerLowest",
  "surfaceContainerLow",
  "surfaceContainer",
  "surfaceContainerHigh",
  "surfaceContainerHighest",
  "outline",
  "outlineVariant",
  "shadow",
  "scrim",
  "inverseSurface",
  "inverseOnSurface",
  "inversePrimary",
  "surfaceTint",
];

function buildPaletteGroup(palette) {
  const out = {};
  for (const tone of TONES) {
    out[String(tone)] = {
      $type: "color",
      $value: hexFromArgb(palette.tone(tone)).toUpperCase(),
    };
  }
  return out;
}

function buildSchemeTokens(scheme, themeName, seed, schemeName, contrast) {
  const color = {};
  for (const role of ROLE_NAMES) {
    const dynColor = MaterialDynamicColors[role];
    if (!dynColor) continue;
    color[toKebab(role)] = {
      $type: "color",
      $value: hexFromArgb(dynColor.getArgb(scheme)).toUpperCase(),
    };
  }
  return {
    $description: `M3 ${themeName} semantic color roles generated from seed ${seed} (scheme ${schemeName}, contrast ${contrast})`,
    md: {
      sys: {
        color,
      },
    },
  };
}

function main() {
  const { seed, scheme, contrast } = parseArgs(process.argv.slice(2));
  const SchemeClass = SCHEMES[scheme];
  const sourceHct = Hct.fromInt(argbFromHex(seed));
  const lightScheme = new SchemeClass(sourceHct, false, contrast);
  const darkScheme = new SchemeClass(sourceHct, true, contrast);

  const refTokens = {
    $description: `M3 HCT tonal reference palettes generated from seed ${seed} (scheme ${scheme}, H:${Math.round(sourceHct.hue)}, C:${Math.round(sourceHct.chroma)}, T:${Math.round(sourceHct.tone)})`,
    md: {
      ref: {
        palette: {
          primary: buildPaletteGroup(lightScheme.primaryPalette),
          secondary: buildPaletteGroup(lightScheme.secondaryPalette),
          tertiary: buildPaletteGroup(lightScheme.tertiaryPalette),
          neutral: buildPaletteGroup(lightScheme.neutralPalette),
          "neutral-variant": buildPaletteGroup(lightScheme.neutralVariantPalette),
          error: buildPaletteGroup(lightScheme.errorPalette),
        },
      },
    },
  };

  const outDir = resolve("design/tokens");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    resolve(outDir, "ref.color.tokens.json"),
    `${JSON.stringify(refTokens, null, 2)}\n`,
  );
  writeFileSync(
    resolve(outDir, "sys.color.light.tokens.json"),
    `${JSON.stringify(buildSchemeTokens(lightScheme, "light", seed, scheme, contrast), null, 2)}\n`,
  );
  writeFileSync(
    resolve(outDir, "sys.color.dark.tokens.json"),
    `${JSON.stringify(buildSchemeTokens(darkScheme, "dark", seed, scheme, contrast), null, 2)}\n`,
  );

  console.log(
    `Generated M3 tokens from seed ${seed} (scheme:${scheme}, H:${Math.round(sourceHct.hue)} C:${Math.round(sourceHct.chroma)} T:${Math.round(sourceHct.tone)}, contrast:${contrast})`,
  );
  console.log("  - design/tokens/ref.color.tokens.json");
  console.log("  - design/tokens/sys.color.light.tokens.json");
  console.log("  - design/tokens/sys.color.dark.tokens.json");
}

main();
