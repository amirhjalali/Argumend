import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) &&
      !entry.name.includes(".test.") &&
      !entry.name.includes(".spec.")
      ? [path]
      : [];
  });
}

describe("client/server module boundaries", () => {
  it("keeps server credentials, provider modules, and heavy topic bundles out of every client entry", () => {
    const files = ["app", "components", "hooks"].flatMap(sourceFiles);
    const forbiddenImports =
      /^@\/(?:lib\/(?:agents|auth$|db(?:\/|$)|analyze\/extractor$|judge\/council$)|data\/(?:topics$|topicLoader$))/;
    const violations: string[] = [];

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      if (!/^\s*["']use client["'];?/.test(source)) continue;
      const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);

      for (const statement of sourceFile.statements) {
        if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) continue;
        const specifier = statement.moduleSpecifier;
        if (ts.isStringLiteral(specifier) && forbiddenImports.test(specifier.text)) {
          violations.push(`${file}: ${specifier.text}`);
        }
      }
      for (const match of source.matchAll(/process\.env\.([A-Z0-9_]+)/g)) {
        if (!match[1].startsWith("NEXT_PUBLIC_")) {
          violations.push(`${file}: process.env.${match[1]}`);
        }
      }
    }

    expect(
      violations,
      "Client modules must not import server credentials, DB/provider modules, or the full data/topics bundle (use @/data/topicIndex summaries instead).",
    ).toEqual([]);
  });

  it("keeps direct postgres drivers confined to lib/db so database init stays lazy", () => {
    const files = ["app", "components", "hooks", "lib", "scripts"].flatMap(sourceFiles);
    const violations: string[] = [];

    for (const file of files) {
      const rel = relative(process.cwd(), file).split("\\").join("/");
      if (rel.startsWith("lib/db/")) continue;
      const source = readFileSync(file, "utf8");
      const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);

      for (const statement of sourceFile.statements) {
        if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) continue;
        const specifier = statement.moduleSpecifier;
        if (
          ts.isStringLiteral(specifier) &&
          (specifier.text === "postgres" || specifier.text === "drizzle-orm/postgres-js")
        ) {
          violations.push(`${rel}: ${specifier.text}`);
        }
      }
    }

    expect(
      violations,
      "Import getDb() / isDatabaseConfigured() from @/lib/db instead of importing postgres drivers directly.",
    ).toEqual([]);
  });
});
