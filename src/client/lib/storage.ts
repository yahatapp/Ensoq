import type { Digest, DigestSummary } from "../../shared/types";

const KEYS = {
  readTopics: "ensoq:read-topics",
  colorScheme: "ensoq:color-scheme",
  fontScale: "ensoq:font-scale",
  latestDigest: "ensoq:cache:latest",
  digestList: "ensoq:cache:list",
  digestPrefix: "ensoq:cache:digest:",
} as const;

export type ThemeOverride = "light" | "dark" | null;
export type FontScale = "normal" | "large";

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

export function loadReadTopics(): Set<string> {
  const raw = safeGet(KEYS.readTopics);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? new Set(parsed.filter((v): v is string => typeof v === "string"))
      : new Set();
  } catch {
    return new Set();
  }
}

export function saveReadTopics(ids: Set<string>): void {
  safeSet(KEYS.readTopics, JSON.stringify([...ids]));
}

export function loadThemeOverride(): ThemeOverride {
  const value = safeGet(KEYS.colorScheme);
  return value === "light" || value === "dark" ? value : null;
}

export function applyThemeOverride(override: ThemeOverride): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (override === "light" || override === "dark") {
    meta?.setAttribute("content", override);
    document.documentElement.dataset.theme = override;
    safeSet(KEYS.colorScheme, override);
  } else {
    meta?.setAttribute("content", "light dark");
    delete document.documentElement.dataset.theme;
    safeRemove(KEYS.colorScheme);
  }
}

export function getRenderedTheme(): "light" | "dark" {
  const override = loadThemeOverride();
  if (override) return override;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function loadFontScale(): FontScale {
  return safeGet(KEYS.fontScale) === "large" ? "large" : "normal";
}

export function saveFontScale(scale: FontScale): void {
  safeSet(KEYS.fontScale, scale);
}

export function cacheDigest(digest: Digest, isLatest = false): void {
  safeSet(`${KEYS.digestPrefix}${digest.date}`, JSON.stringify(digest));
  if (isLatest) {
    safeSet(KEYS.latestDigest, JSON.stringify(digest));
  }
}

export function loadCachedDigest(date?: string): Digest | null {
  const raw = date ? safeGet(`${KEYS.digestPrefix}${date}`) : safeGet(KEYS.latestDigest);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Digest;
  } catch {
    return null;
  }
}

export function cacheDigestList(list: DigestSummary[]): void {
  safeSet(KEYS.digestList, JSON.stringify(list));
}

export function loadCachedDigestList(): DigestSummary[] | null {
  const raw = safeGet(KEYS.digestList);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as DigestSummary[]) : null;
  } catch {
    return null;
  }
}

export const COLOR_SCHEME_STORAGE_KEY = KEYS.colorScheme;
