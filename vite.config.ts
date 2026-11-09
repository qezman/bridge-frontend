import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In dev, Vite proxies API paths to bridge-backend; in production Fastify serves both
const API_PATHS = ["/transfers", "/rates", "/health"];
const API_TARGET = process.env.BRIDGE_API_URL ?? "http://localhost:3000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Inline config stops Vite loading a postcss.config from a parent folder (Tailwind v4 needs no PostCSS)
  css: { postcss: {} },
  server: {
    port: 5173,
    proxy: Object.fromEntries(API_PATHS.map((path) => [path, API_TARGET])),
  },
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
  },
});
