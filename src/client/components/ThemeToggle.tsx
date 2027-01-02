import { useEffect } from "preact/hooks";
import {
  applyThemeOverride,
  COLOR_SCHEME_STORAGE_KEY,
  getRenderedTheme,
} from "../lib/storage";
import { IconMoon, IconSun } from "./Icons";

export function ThemeToggle() {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== COLOR_SCHEME_STORAGE_KEY) return;
      const next =
        event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
      applyThemeOverride(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleToggle = () => {
    // Two-state toggle per Modern Web Guidance:
    // Select opposite of rendered scheme; clear stored override if it matches OS preference.
    const rendered = getRenderedTheme();
    const target: "light" | "dark" = rendered === "dark" ? "light" : "dark";
    const system: "light" | "dark" = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";

    if (target === system) {
      applyThemeOverride(null);
    } else {
      applyThemeOverride(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Toggle color theme"
      class="touch-target inline-flex items-center justify-center rounded-md-full text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.95] transition-transform cursor-pointer"
    >
      <span class="theme-icon-dark items-center justify-center">
        <IconMoon className="w-5 h-5" />
      </span>
      <span class="theme-icon-light items-center justify-center">
        <IconSun className="w-5 h-5" />
      </span>
    </button>
  );
}
