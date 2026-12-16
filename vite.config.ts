import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    {
      name: "copy-local-assets",
      apply: "build",
      writeBundle(outputOptions) {
        const assetsDirectory = resolve(process.cwd(), "assets");
        if (existsSync(assetsDirectory)) {
          cpSync(assetsDirectory, resolve(outputOptions.dir || "dist", "assets"), {
            recursive: true,
            force: true,
          });
        }
      },
    },
  ],
});
