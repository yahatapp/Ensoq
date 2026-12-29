export type AppRuntimeMode = "mini-app" | "preview" | "web";

export interface MiniAppConfig {
  enabled: boolean;
  mode: AppRuntimeMode;
  liffId: string;
}

export interface MiniAppState {
  mode: AppRuntimeMode;
  ready: boolean;
  inClient: boolean;
  error: string | null;
}

interface LiffLike {
  init: (config: { liffId: string }) => Promise<void>;
  isInClient: () => boolean;
  openWindow: (params: { url: string; external?: boolean }) => void;
}

let activeLiff: LiffLike | null = null;

/**
 * Resolve runtime mode from Vite environment variables.
 * Preview mode always disables LINE Mini App / LIFF initialization so PR
 * Previews open cleanly as standalone Web apps.
 */
export function resolveMiniAppConfig(env: {
  VITE_APP_MODE?: string;
  VITE_LIFF_ID?: string;
}): MiniAppConfig {
  const appMode = env.VITE_APP_MODE?.trim().toLowerCase();
  if (appMode === "preview") {
    return { enabled: false, mode: "preview", liffId: "" };
  }

  const liffId = env.VITE_LIFF_ID?.trim() ?? "";
  if (liffId.length > 0) {
    return { enabled: true, mode: "mini-app", liffId };
  }

  return { enabled: false, mode: "web", liffId: "" };
}

export async function initLineMiniApp(): Promise<MiniAppState> {
  const config = resolveMiniAppConfig({
    VITE_APP_MODE: import.meta.env.VITE_APP_MODE,
    VITE_LIFF_ID: import.meta.env.VITE_LIFF_ID,
  });

  if (!config.enabled) {
    activeLiff = null;
    return {
      mode: config.mode,
      ready: true,
      inClient: false,
      error: null,
    };
  }

  try {
    const { default: liff } = await import("@line/liff");
    await liff.init({ liffId: config.liffId });
    activeLiff = liff;
    return {
      mode: "mini-app",
      ready: true,
      inClient: liff.isInClient(),
      error: null,
    };
  } catch (err) {
    activeLiff = null;
    return {
      mode: "web",
      ready: true,
      inClient: false,
      error: err instanceof Error ? err.message : "Failed to initialize LINE Mini App SDK.",
    };
  }
}

/**
 * Open external article links in the system browser when running inside the
 * LINE client. Returns false outside LINE so standard anchor behavior runs.
 */
export function openExternalUrl(url: string): boolean {
  if (!activeLiff || !activeLiff.isInClient()) {
    return false;
  }
  activeLiff.openWindow({ url, external: true });
  return true;
}
