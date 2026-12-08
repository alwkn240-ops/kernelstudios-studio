import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  root: resolve(import.meta.dirname),
  publicDir: resolve(import.meta.dirname, "../public"),
  build: { outDir: resolve(import.meta.dirname, "../site-dist"), emptyOutDir: true },
  server: { port: 5174 },
});
