import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

const enableRemoteBindings =
  Boolean(process.env.CLOUDFLARE_API_TOKEN) ||
  process.env.ENSOQ_REMOTE_BINDINGS === "1";

export default defineConfig({
  plugins: [
    tailwindcss(),
    cloudflare({
      remoteBindings: enableRemoteBindings,
    }),
  ],
  esbuild: {
    jsx: "automatic",
    jsxImportSource: "preact",
  },
  environments: {
    ssr: {
      build: {
        sourcemap: true,
      },
    },
  },
});
