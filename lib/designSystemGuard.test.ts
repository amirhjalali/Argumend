import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SCAN_ROOTS = ["app", "components", "lib"];
const SOURCE_EXT = /\.(tsx?|css)$/;

const FORBIDDEN_TAILWIND =
  /(?:^|[\s"'`:/])(?:bg|text|border|ring|from|to|via|fill|stroke|decoration|outline|accent|divide|placeholder)-(?:amber|orange)-[0-9]{2,3}\b/g;

const FORBIDDEN_HEX =
  /#(?:f59e0b|d97706|b45309|fbbf24|fcd34d|fde68a|ea580c|f97316|fb923c|ff8c00|ffa500)\b/gi;

function collect(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      out.push(...collect(full));
    } else if (
      SOURCE_EXT.test(entry.name) &&
      !entry.name.includes(".test.") &&
      !entry.name.includes(".spec.")
    ) {
      out.push(full);
    }
  }
  return out;
}

describe("design system guard: no amber or tangerine", () => {
  it("forbids amber/orange Tailwind utilities and hex codes in source files", () => {
    const violations: string[] = [];
    for (const root of SCAN_ROOTS) {
      for (const file of collect(join(ROOT, root))) {
        const rel = relative(ROOT, file).split("\\").join("/");
        const source = readFileSync(file, "utf8");
        const twHits = [...source.matchAll(FORBIDDEN_TAILWIND)].map((m) => m[0].trim());
        const hexHits = [...source.matchAll(FORBIDDEN_HEX)].map((m) => m[0]);
        if (twHits.length > 0 || hexHits.length > 0) {
          violations.push(`${rel}: ${[...twHits, ...hexHits].join(", ")}`);
        }
      }
    }
    expect(
      violations,
      "Never use amber or tangerine colors. Use the stone/parchment, deep teal (#3a6965), rust (#C4613C), brown (#8B5A3C), or crux crimson (#a23b3b) tokens.",
    ).toEqual([]);
  });
});
