import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const EM_DASH = "\u2014";
const MAX_AGENTS_MD_BYTES = 2500;

function collectSkills(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectSkills(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

describe("agent instruction hygiene guards", () => {
  it("keeps AGENTS.md concise and prevents prose re-bloat", () => {
    const raw = readFileSync(join(ROOT, "AGENTS.md"), "utf8");
    const bytes = Buffer.byteLength(raw, "utf8");
    expect(
      bytes,
      `AGENTS.md is ${bytes} bytes (max ${MAX_AGENTS_MD_BYTES}). Convert enforceable rules into tests/lints instead of adding prose.`,
    ).toBeLessThanOrEqual(MAX_AGENTS_MD_BYTES);
  });

  it("keeps CLAUDE.md and GEMINI.md as thin pointers to AGENTS.md", () => {
    const claude = readFileSync(join(ROOT, "CLAUDE.md"), "utf8").trim();
    const gemini = readFileSync(join(ROOT, "GEMINI.md"), "utf8").trim();
    expect(claude).toBe("@AGENTS.md");
    expect(gemini).toContain("AGENTS.md");
    expect(Buffer.byteLength(gemini, "utf8")).toBeLessThanOrEqual(120);
  });

  it("forbids em dashes and stale deleted route/runtime claims in root agent docs and skills", () => {
    const files = [
      join(ROOT, "AGENTS.md"),
      join(ROOT, "CLAUDE.md"),
      join(ROOT, "GEMINI.md"),
      ...collectSkills(join(ROOT, ".claude", "skills")),
    ];
    const violations: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (text.includes(EM_DASH)) violations.push(`${file}: contains em dash`);
      if (/\/api\/(debate|judge)\b/.test(text)) violations.push(`${file}: references deleted /api/debate or /api/judge`);
      if (/\bNode\.js 20\b/.test(text)) violations.push(`${file}: references stale Node.js 20 runtime`);
    }
    expect(violations).toEqual([]);
  });
});
