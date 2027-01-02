import type { ComponentChildren } from "preact";
import type { FontScale } from "../lib/storage";
import { IconArchive, IconBookOpen, IconKeyboard, IconTranslate } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

export type AppView = "today" | "archive";

interface AppShellProps {
  activeView: AppView;
  fontScale: FontScale;
  allSwapped: boolean;
  canToggleAll: boolean;
  isPreview?: boolean;
  onNavigate: (view: AppView) => void;
  onToggleFontScale: () => void;
  onToggleGlobalSwap: () => void;
  onOpenShortcuts?: () => void;
  children: ComponentChildren;
}

export function AppShell({
  activeView,
  fontScale,
  allSwapped,
  canToggleAll,
  isPreview = false,
  onNavigate,
  onToggleFontScale,
  onToggleGlobalSwap,
  onOpenShortcuts,
  children,
}: AppShellProps) {
  return (
    <div class="min-h-dvh flex flex-col bg-md-surface text-md-on-surface">
      {/* Unified mobile-first sticky top app bar */}
      <header class="safe-top sticky top-0 z-20 bg-md-surface-container-low/95 backdrop-blur-sm border-b border-md-outline-variant/35">
        <div class="app-column flex items-center justify-between px-3 py-1">
          <div class="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("today")}
              class="touch-target inline-flex items-center gap-2 px-2 rounded-md-large hover:opacity-85 active:opacity-75 transition-opacity text-left cursor-pointer"
            >
              <img src="/icon.svg" alt="" class="w-8 h-8 rounded-md-small" />
              <span class="text-md-title-medium font-semibold tracking-tight text-md-on-surface">
                Ensoq
              </span>
            </button>
            {isPreview && (
              <span class="inline-flex items-center px-2 py-1 rounded-md-full bg-md-tertiary-container text-md-on-tertiary-container text-md-label-small font-medium">
                Preview
              </span>
            )}
          </div>

          <div class="flex items-center gap-1">
            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                aria-label="Keyboard shortcuts (?)"
                title="Keyboard shortcuts (?)"
                class="touch-target hidden md-medium:inline-flex items-center justify-center rounded-md-full text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-highest active:scale-[0.95] transition-colors cursor-pointer"
              >
                <IconKeyboard className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-label={fontScale === "large" ? "Use standard font size" : "Use larger font size"}
              class="touch-target inline-flex items-center justify-center rounded-md-full text-md-label-large font-semibold text-md-on-surface-variant hover:bg-md-surface-container-high active:bg-md-surface-container-high active:scale-[0.95] transition-transform cursor-pointer"
            >
              {fontScale === "large" ? "A−" : "A+"}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile-first single-column reading workspace */}
      <main class="flex-1 w-full px-4 pt-5 pb-28">
        <div class="app-column">{children}</div>
      </main>

      {/* Thumb-zone fixed bottom navigation bar */}
      <nav
        aria-label="Primary navigation"
        class="safe-bottom fixed bottom-0 inset-x-0 z-20 bg-md-surface-container/95 backdrop-blur-sm border-t border-md-outline-variant/35"
      >
        <div class="app-column flex items-center justify-around px-2 pt-1">
          <BottomNavButton
            active={activeView === "today"}
            label="Today"
            onClick={() => onNavigate("today")}
          >
            <IconBookOpen className="w-5 h-5" />
          </BottomNavButton>

          <BottomNavButton
            active={activeView === "archive"}
            label="Archive"
            onClick={() => onNavigate("archive")}
          >
            <IconArchive className="w-5 h-5" />
          </BottomNavButton>

          <button
            type="button"
            disabled={!canToggleAll}
            onClick={onToggleGlobalSwap}
            aria-pressed={allSwapped}
            class="group touch-target flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-md-large disabled:opacity-40 active:scale-[0.96] transition-transform cursor-pointer"
          >
            <span
              class={
                allSwapped && canToggleAll
                  ? "inline-flex items-center justify-center w-14 h-8 rounded-md-full bg-md-primary-container text-md-on-primary-container group-hover:opacity-90 transition-colors"
                  : "inline-flex items-center justify-center w-14 h-8 rounded-md-full text-md-on-surface-variant group-hover:bg-md-surface-container-high group-disabled:group-hover:bg-transparent transition-colors"
              }
            >
              <IconTranslate className="w-5 h-5" />
            </span>
            <span
              class={
                allSwapped && canToggleAll
                  ? "text-md-label-medium font-semibold text-md-on-surface"
                  : "text-md-label-medium font-medium text-md-on-surface-variant"
              }
            >
              {allSwapped && canToggleAll ? "All EN" : "All JA"}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ComponentChildren;
}

function BottomNavButton({ active, label, onClick, children }: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      class="group touch-target flex-1 flex flex-col items-center justify-center gap-1 py-1 rounded-md-large active:scale-[0.96] transition-transform cursor-pointer"
    >
      <span
        class={
          active
            ? "inline-flex items-center justify-center w-14 h-8 rounded-md-full bg-md-secondary-container text-md-on-secondary-container group-hover:opacity-90 transition-colors"
            : "inline-flex items-center justify-center w-14 h-8 rounded-md-full text-md-on-surface-variant group-hover:bg-md-surface-container-high transition-colors"
        }
      >
        {children}
      </span>
      <span
        class={
          active
            ? "text-md-label-medium font-semibold text-md-on-surface"
            : "text-md-label-medium font-medium text-md-on-surface-variant"
        }
      >
        {label}
      </span>
    </button>
  );
}
