import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/worker/index.ts" with { type: "cf-worker" };

const LOCAL_PLACEHOLDER_D1_ID = "11111111-1111-4111-8111-111111111111";

export default defineConfig(({ isPreview }) => {
  const prodD1Id = process.env.CLOUDFLARE_D1_ID?.trim() || LOCAL_PLACEHOLDER_D1_ID;
  const previewD1Id = process.env.CLOUDFLARE_PREVIEW_D1_ID?.trim() || prodD1Id;

  return {
    worker: {
      name: "ensoq",
      entrypoint,
      compatibilityDate: "2026-12-28",
      compatibilityFlags: ["nodejs_compat"],
      domains: [
        { hostname: "ensoq.yahatapp.dev", production: true, previews: true },
      ],
      workersDev: false,
      previewUrls: false,
      assets: {
        notFoundHandling: "single-page-application",
        runWorkerFirst: ["/api/*"],
      },
      observability: {
        enabled: true,
        logs: {
          enabled: true,
          headSamplingRate: 1,
        },
        traces: {
          enabled: true,
          headSamplingRate: isPreview ? 1 : 0.1,
        },
      },
      // Run daily digest generation Cron only in production, never on PR Previews.
      triggers: isPreview ? [] : [triggers.scheduled({ schedule: "0 21 * * *" })],
      env: {
        DB: bindings.d1({
          id: isPreview ? previewD1Id : prodD1Id,
          name: isPreview ? "ensoq-db-preview" : "ensoq-db",
        }),
        AI: bindings.ai(),
        AI_MODEL: bindings.text("@cf/meta/llama-3.3-70b-instruct-fp8-fast"),
        APP_ENV: bindings.text(isPreview ? "preview" : "production"),
      },
    },
  };
});
