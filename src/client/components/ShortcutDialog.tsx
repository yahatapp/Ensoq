import { useEffect, useRef } from "preact/hooks";
import { IconClose } from "./Icons";

interface ShortcutDialogProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: ReadonlyArray<{ keys: string[]; label: string; detail: string }> = [
  { keys: ["j", "↓"], label: "Next sentence", detail: "Move reading cursor forward" },
  { keys: ["k", "↑"], label: "Previous sentence", detail: "Move reading cursor backward" },
  { keys: ["Space", "t"], label: "Swap EN ⇄ JA", detail: "Replace active sentence in place" },
  { keys: ["n", "p"], label: "Next / Prev topic", detail: "Jump between digest topics" },
  { keys: ["a"], label: "Toggle all", detail: "Swap every sentence in the digest" },
  { keys: ["m"], label: "Mark as read", detail: "Toggle read state of active topic" },
  { keys: ["?"], label: "Shortcuts", detail: "Open or close this dialog" },
];

export function ShortcutDialog({ open, onClose }: ShortcutDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Fallback for browsers without native dialog closedby="any" (e.g., Safari).
    let cleanupOutside: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupOutside?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shortcut-dialog-title"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div class="p-md-6">
        <div class="flex items-center justify-between gap-md-4 mb-md-4">
          <h1 id="shortcut-dialog-title" class="text-[1.375rem] font-medium text-md-on-surface">
            Keyboard Shortcuts
          </h1>
          <form method="dialog">
            <button
              type="submit"
              autofocus
              aria-label="Close keyboard shortcuts"
              class="touch-target inline-flex items-center justify-center rounded-md-full text-md-on-surface-variant active:bg-md-surface-container-highest active:scale-[0.95] transition-transform cursor-pointer"
            >
              <IconClose />
            </button>
          </form>
        </div>

        <p class="text-[0.875rem] text-md-on-surface-variant mb-md-5">
          Read smoothly without touching the mouse. Press{" "}
          <kbd class="keycap">Space</kbd> to swap only the focused sentence in place.
        </p>

        <ul class="space-y-md-2">
          {SHORTCUTS.map((item) => (
            <li
              key={item.label}
              class="flex items-center justify-between gap-md-4 rounded-md-medium bg-md-surface-container-low px-md-4 py-md-3"
            >
              <div>
                <div class="text-[0.875rem] font-medium text-md-on-surface">{item.label}</div>
                <div class="text-[0.75rem] text-md-on-surface-variant">{item.detail}</div>
              </div>
              <div class="flex items-center gap-md-1 shrink-0">
                {item.keys.map((k, idx) => (
                  <span key={k} class="inline-flex items-center gap-md-1">
                    {idx > 0 && <span class="text-[0.75rem] text-md-outline">/</span>}
                    <kbd class="keycap">{k}</kbd>
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
