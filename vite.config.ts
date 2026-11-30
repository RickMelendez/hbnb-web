import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command, mode }) => {
  // A production bundle without the API URL would deploy fine and then load nothing.
  if (command === "build" && !loadEnv(mode, ".").VITE_API_URL) {
    throw new Error("VITE_API_URL must be set to build the app (see .env.example).");
  }

  return {
    plugins: [react()],
    test: {
      environment: "jsdom",
      restoreMocks: true,
      setupFiles: ["src/test/setup.ts"],
      env: { VITE_API_URL: "https://api.test" },
      unstubEnvs: true,
      unstubGlobals: true,
    },
  };
});
