#!/usr/bin/env node
/**
 * Generate Material Design 3 W3C DTCG reference & semantic color tokens
 * from a single seed color using @material/material-color-utilities (HCT).
 *
 * Usage:
 *   node scripts/design/generate-m3-tokens.mjs [--seed "#F59E0B"] [--contrast 0.0]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";

const DEFAULT_SEED = "#F59E0B";
const DEFAULT_CONTRAST = 0.0;
const TONES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100];

function parseArgs(argv) {
  let seed = DEFAULT_SEED;
  let contrast = DEFAULT_CONTRAST;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--seed" && argv[i + 1]) seed = argv[++i];
    else if (argv[i] === "--contrast" && argv[i + 1]) contrast = Number(argv[++i]);
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(seed)) {
    throw new Error(`Invalid --seed hex color "${seed}". Expected #RRGGBB.`);
  }
  if (!Number.isFinite(contrast) || contrast < -1 || contrast > 1) {
    throw new Error(`Invalid --contrast "${contrast}". Expected -1.0 to 1.0.`);
  }
  return { seed: seed.toUpperCase(), contrast };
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

function buildSchemeTokens(scheme, themeName, seed, contrast) {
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
    $description: `M3 ${themeName} semantic color roles generated from seed ${seed} (contrast ${contrast})`,
    md: {
      sys: {
        color,
      },
    },
  };
}

function main() {
  const { seed, contrast } = parseArgs(process.argv.slice(2));
  const sourceHct = Hct.fromInt(argbFromHex(seed));
  const lightScheme = new SchemeTonalSpot(sourceHct, false, contrast);
  const darkScheme = new SchemeTonalSpot(sourceHct, true, contrast);

  const refTokens = {
    $description: `M3 HCT tonal reference palettes generated from starter seed ${seed} (H:${Math.round(sourceHct.hue)}, C:${Math.round(sourceHct.chroma)}, T:${Math.round(sourceHct.tone)})`,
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
    `${JSON.stringify(buildSchemeTokens(lightScheme, "light", seed, contrast), null, 2)}\n`,
  );
  writeFileSync(
    resolve(outDir, "sys.color.dark.tokens.json"),
    `${JSON.stringify(buildSchemeTokens(darkScheme, "dark", seed, contrast), null, 2)}\n`,
  );

  console.log(
    `Generated M3 tokens from seed ${seed} (H:${Math.round(sourceHct.hue)} C:${Math.round(sourceHct.chroma)} T:${Math.round(sourceHct.tone)}, contrast:${contrast})`,
  );
  console.log("  - design/tokens/ref.color.tokens.json");
  console.log("  - design/tokens/sys.color.light.tokens.json");
  console.log("  - design/tokens/sys.color.dark.tokens.json");
}

main();
