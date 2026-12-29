import { existsSync, mkdirSync, readdirSync, renameSync, rmdirSync } from "node:fs";

import { resolve } from "node:path";
import preset from "nano-ssg/preact";
import { mergeConfig, searchForWorkspaceRoot } from "vite";

const workspaceRoot = searchForWorkspaceRoot(import.meta.dirname);

export default mergeConfig(preset, {
  root: import.meta.dirname,
  base: "/nano-ux/",
  build: { outDir: "dist" },
  plugins: [
    {
      name: "move-bundle-report",
      writeBundle() {
        const source = resolve(workspaceRoot, ".report");
        const report = resolve(source, "bundle.html");
        if (!existsSync(report)) return;

        const destination = resolve(workspaceRoot, ".reports");

        mkdirSync(destination, { recursive: true });
        renameSync(report, resolve(destination, "bundle.html"));

        if (readdirSync(source).length === 0) rmdirSync(source);
      },
    },
  ],
});
