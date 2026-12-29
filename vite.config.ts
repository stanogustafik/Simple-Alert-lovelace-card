import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/zapny-simple-alert-card.ts",
      formats: ["es"],
      fileName: () => "simple-alert-card.js",
    },
    outDir: "dist",
    emptyOutDir: true,
    minify: true,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  test: { environment: "node", include: ["test/**/*.test.ts"] },
});
