import { defineConfig } from "vite";

// GitHub Pages project site: https://tdl338.github.io/sortimo-planner/
export default defineConfig({
  base: "/sortimo-planner/",
  worker: { format: "es" },
  build: { target: "es2022" },
});
