/**
 * Source-URL health check (Citation Moat maintenance).
 *
 * Fetches every evidence citation URL and categorizes the response so dead
 * citations can be found and repaired:
 *   - DEAD   : 404 / 410 / DNS failure / connection refused  → must fix
 *   - MALFORMED: invalid or placeholder source URL            → must fix
 *   - REDIRECTED: live URL forwarding to a new location       → canonicalize
 *   - BLOCKED: 403 / 429 (live page, anti-bot)               → spot-check only
 *   - BOT_WALL: 2xx behind a cookie-wall bounce (Nature)      → unverifiable, not dead
 *   - ERROR  : timeout / other network error                  → re-check
 *   - OK     : direct 2xx response
 *
 * Crawlers and LLMs follow these links; a 404 is as bad as a fabricated cite.
 *
 * Usage: npm run check:sources              (summary + DEAD list)
 *        npm run check:sources -- --redirects (include redirect destinations)
 *        npm run check:sources -- --all      (list BLOCKED/ERROR too)
 *        npm run check:sources -- --json     (machine-readable)
 */
import { topics } from "../data/topics";
import {
  classifyFetchOutcome,
  validateSourceUrl,
  type SourceUrlStatus,
} from "./source-url-health";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

type Item = { topic: string; evidenceId: string; url: string };
type Status = SourceUrlStatus;
type Result = Item & {
  status: Status;
  code: number | string;
  finalUrl?: string;
};

const CONCURRENCY = 16;
const TIMEOUT_MS = 15000;

function collectLegacyTopicSourceItems(): Item[] {
  const legacyItems: Item[] = [];
  for (const t of topics) {
    for (const p of t.pillars) {
      for (const e of p.evidence ?? []) {
        if (e.sourceUrl) {
          legacyItems.push({ topic: t.id, evidenceId: e.id, url: e.sourceUrl });
        }
        for (const { url } of e.additionalSources ?? []) {
          legacyItems.push({ topic: t.id, evidenceId: e.id, url });
        }
      }
    }
  }
  return legacyItems;
}

function collectDraftArgumentGraphSourceItems(): Item[] {
  const draftsDir = join(process.cwd(), "data/topics/drafts");
  // Absent drafts dir (promoted drafts, sparse checkout) must not crash the
  // legacy link-rot audit — there is simply nothing extra to check.
  if (!existsSync(draftsDir)) return [];
  return readdirSync(draftsDir)
    .filter((name) => name.endsWith(".draft.json"))
    .flatMap((name) => {
      const path = join(draftsDir, name);
      const raw = JSON.parse(readFileSync(path, "utf8")) as {
        topicId?: unknown;
        nodes?: unknown;
      };
      const topic =
        typeof raw.topicId === "string"
          ? raw.topicId
          : basename(name, ".draft.json");
      const nodes = Array.isArray(raw.nodes) ? raw.nodes : [];

      return nodes.flatMap((node) => {
        const candidate = node as {
          id?: unknown;
          source?: { url?: unknown };
        };
        const url = candidate.source?.url;
        if (typeof url !== "string") return [];
        const evidenceId = typeof candidate.id === "string" ? candidate.id : "?";
        return [{ topic, evidenceId, url }];
      });
    });
}

const items: Item[] = [
  ...collectLegacyTopicSourceItems(),
  ...collectDraftArgumentGraphSourceItems(),
];

async function check(item: Item): Promise<Result> {
  const validation = validateSourceUrl(item.url);
  if (!validation.valid) {
    return {
      ...item,
      status: "MALFORMED",
      code: validation.reason,
    };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const headers = {
    // A realistic UA reduces false 403s from anti-bot filters.
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    Accept: "text/html,application/xhtml+xml,application/pdf,*/*",
  };
  try {
    // Prefer GET (many servers 405/403 a HEAD); we don't read the body.
    const res = await fetch(item.url, {
      method: "GET",
      redirect: "follow",
      signal: ctrl.signal,
      headers,
    });
    // We only need response metadata; releasing the body avoids keeping
    // hundreds of HTTP connections alive after the report has printed.
    await res.body?.cancel();
    const code = res.status;
    const status = classifyFetchOutcome({
      code,
      finalUrl: res.url,
      redirected: res.redirected,
      requestedUrl: validation.normalized,
    });
    return {
      ...item,
      status,
      code,
      ...(res.redirected ? { finalUrl: res.url } : {}),
    };
  } catch (err) {
    const msg = (err as Error)?.message ?? String(err);
    // DNS / refused / cert failures mean the resource is effectively gone.
    const dead = /ENOTFOUND|ECONNREFUSED|getaddrinfo|ERR_TLS|certificate/i.test(msg);
    return { ...item, status: dead ? "DEAD" : "ERROR", code: msg.slice(0, 40) };
  } finally {
    clearTimeout(timer);
  }
}

// Simple concurrency-limited map.
async function run(): Promise<Result[]> {
  const out: Result[] = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await check(items[idx]);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return out;
}

async function main() {
  const results = await run();
  const by = (status: Status) => results.filter((result) => result.status === status);
  const dead = by("DEAD");
  const malformed = by("MALFORMED");
  const redirected = by("REDIRECTED");
  const blocked = by("BLOCKED");
  const botWall = by("BOT_WALL");
  const error = by("ERROR");

  if (process.argv.includes("--json")) {
    console.log(
      JSON.stringify(
        {
          total: results.length,
          dead,
          malformed,
          redirected,
          blocked,
          botWall,
          error,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(
      `Checked ${results.length} source URLs — OK ${by("OK").length} | REDIRECTED ${redirected.length} | DEAD ${dead.length} | MALFORMED ${malformed.length} | BLOCKED(anti-bot) ${blocked.length} | UNVERIFIABLE(bot wall) ${botWall.length} | ERROR ${error.length}\n`,
    );
    const show = (label: string, resultSet: Result[]) => {
      if (!resultSet.length) return;
      console.log(`${label} (${resultSet.length}):`);
      for (const result of resultSet) {
        const destination = result.finalUrl
          ? `\n     → ${result.finalUrl}`
          : "";
        console.log(
          `  [${result.code}] ${result.topic} :: ${result.evidenceId}\n     ${result.url}${destination}`,
        );
      }
      console.log("");
    };
    show("DEAD — must fix", dead);
    show("MALFORMED — must fix", malformed);
    if (
      process.argv.includes("--all") ||
      process.argv.includes("--redirects")
    ) {
      show("REDIRECTED — consider canonicalizing", redirected);
    }
    if (process.argv.includes("--all")) {
      show("ERROR — re-check", error);
      show("BLOCKED — likely live (anti-bot), spot-check", blocked);
      show("UNVERIFIABLE — alive behind a cookie wall (bot-blocked)", botWall);
    }
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
