import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const buildId = String(Date.now());
function versionFilePlugin(): Plugin {
  return {
    name: "atomia-version-file",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ buildId }) });
    }
  };
}

export default defineConfig({
  plugins: [react(), versionFilePlugin()],
  define: { __BUILD_ID__: JSON.stringify(buildId) },
  server: { port: 5173 },
  build: {
    target: "es2020", sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) return "three";
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler") || id.includes("node_modules/zustand")) return "react-vendor";
          return undefined;
        }
      }
    }
  }
});
