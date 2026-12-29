import { describe, expect, it } from "vitest";
import { resolveMiniAppConfig } from "../src/client/lib/line-mini-app";

describe("resolveMiniAppConfig", () => {
  it("disables LIFF in preview mode even if VITE_LIFF_ID is set", () => {
    expect(
      resolveMiniAppConfig({
        VITE_APP_MODE: "preview",
        VITE_LIFF_ID: "1234567890-AbCdEfGh",
      }),
    ).toEqual({
      enabled: false,
      mode: "preview",
      liffId: "",
    });
  });

  it("enables LINE Mini App in production when VITE_LIFF_ID is provided", () => {
    expect(
      resolveMiniAppConfig({
        VITE_APP_MODE: "production",
        VITE_LIFF_ID: "  1234567890-AbCdEfGh  ",
      }),
    ).toEqual({
      enabled: true,
      mode: "mini-app",
      liffId: "1234567890-AbCdEfGh",
    });
  });

  it("falls back to plain web mode when VITE_LIFF_ID is empty", () => {
    expect(
      resolveMiniAppConfig({
        VITE_APP_MODE: "production",
        VITE_LIFF_ID: "",
      }),
    ).toEqual({
      enabled: false,
      mode: "web",
      liffId: "",
    });
  });
});
