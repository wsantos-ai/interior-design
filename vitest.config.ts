import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Testes de lógica e do route handler — ambiente node é suficiente.
    // (jsdom/@vitejs/plugin-react exigiriam Node >= 20.19; este ambiente usa 20.9.)
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
