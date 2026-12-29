import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { Script } from "node:vm";

const source = await readFile(new URL("../dist/theme-init.js", import.meta.url), "utf8");

const script = new Script(source);

type PageInput = {
  storage?: Record<string, string>;
  defaultTheme?: string;
  initialClass?: string;
};

const loadPage = ({ storage, defaultTheme, initialClass = "dark" }: PageInput) => {
  const classes = new Set(["app", initialClass]);

  const classList = {
    toggle(name: string, enabled: boolean) {
      if (enabled) classes.add(name);
      else classes.delete(name);
    },
  };

  const document = {
    documentElement: { classList },
    currentScript: {
      getAttribute(name: string) {
        return name === "data-default-theme" ? defaultTheme : null;
      },
    },
  };

  const localStorage = {
    getItem(key: string) {
      if (!storage) throw new Error("Storage blocked");
      return storage[key] ?? null;
    },
  };

  script.runInNewContext({ document, localStorage });

  const result = Array.from(classes);
  return result;
};

describe("Theme initialization before hydration", () => {
  it("replaces a dark page default with saved light", () => {
    const classes = loadPage({ storage: { "nano-ux-theme": "light" } });
    assert.deepEqual(classes, ["app", "light"]);
  });

  it("replaces a light page default with saved dark", () => {
    const classes = loadPage({
      initialClass: "light",
      storage: { "nano-ux-theme": "dark" },
    });

    assert.deepEqual(classes, ["app", "dark"]);
  });

  it("removes explicit classes for a saved system preference", () => {
    const classes = loadPage({
      defaultTheme: "dark",
      storage: { "nano-ux-theme": "system" },
    });

    assert.deepEqual(classes, ["app"]);
  });

  it("reads the previous key before migration", () => {
    const classes = loadPage({ storage: { "nano-ui-theme": "light" } });
    assert.deepEqual(classes, ["app", "light"]);
  });

  it("ignores a choice made before 3 AM on a previous day", () => {
    const selectedAt = new Date(2020, 0, 1, 2).getTime();

    const classes = loadPage({
      storage: {
        "nano-ux-theme": "dark",
        "nano-ux-theme-selected-at": String(selectedAt),
      },
    });

    assert.deepEqual(classes, ["app"]);
  });

  it("uses the configured default when storage is blocked", () => {
    const classes = loadPage({ defaultTheme: "light" });
    assert.deepEqual(classes, ["app", "light"]);
  });

  it("uses the system preference when the saved theme is invalid", () => {
    const classes = loadPage({ storage: { "nano-ux-theme": "unknown" } });
    assert.deepEqual(classes, ["app"]);
  });
});
