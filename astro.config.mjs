// @ts-check
import { defineConfig } from "astro/config";

// dist/ holds the generated data bundle, so the website builds into site-dist/.
export default defineConfig({
  outDir: "./site-dist",
  trailingSlash: "ignore",
});
