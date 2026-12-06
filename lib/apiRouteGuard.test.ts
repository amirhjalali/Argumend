import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

function findApiRoutes(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return findApiRoutes(full);
    return /^route\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

const routes = findApiRoutes(join(process.cwd(), "app", "api")).sort();

describe("API route hygiene guards", () => {
  it("never exposes raw exception .message in API routes", () => {
    const violations: string[] = [];
    for (const file of routes) {
      const rel = relative(process.cwd(), file).split("\\").join("/");
      const source = readFileSync(file, "utf8");
      if (/\b(?:error|err)\s*(?:\?\.|\.)\s*message\b/.test(source)) {
        violations.push(rel);
      }
    }
    expect(
      violations,
      "API routes must return sanitized error messages rather than leaking raw error.message.",
    ).toEqual([]);
  });

  it("never invokes getDb() eagerly at module top level in API routes", () => {
    const violations: string[] = [];
    for (const file of routes) {
      const rel = relative(process.cwd(), file).split("\\").join("/");
      const source = readFileSync(file, "utf8");
      const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
      for (const stmt of sf.statements) {
        if (ts.isVariableStatement(stmt) || ts.isExpressionStatement(stmt)) {
          const text = stmt.getText(sf);
          if (/\bgetDb\s*\(/.test(text)) {
            violations.push(rel);
          }
        }
      }
    }
    expect(
      violations,
      "Call getDb() lazily inside route handlers so offline mode never fails at import time.",
    ).toEqual([]);
  });
});
