import { NextResponse } from "next/server";
import { MAP_COUNT, TOPIC_COUNT } from "@/data/topicIndex";
import { HealthResponseSchema } from "./_schema";

export const dynamic = "force-dynamic";

function liveModeEnabled(): boolean {
  return [
    process.env.ENABLE_LIVE_ANALYZE_API,
    process.env.ENABLE_LIVE_DEBATE_API,
    process.env.ENABLE_LIVE_JUDGING_API,
    // Not a provider check: the disagreement diagnosis is live-model work, so
    // its runtime mode belongs in the probe's mode reporting.
    process.env.ENABLE_DISAGREEMENT_V2,
  ].some((value) => value === "true");
}

/** Static content controls readiness. Database connectivity is reported separately. */
export async function GET() {
  const connectionString = process.env.DATABASE_URL?.trim();
  let database: "ok" | "unconfigured" | "error" = "unconfigured";
  if (connectionString) {
    try {
      const { probeDatabase } = await import("@/lib/db/health");
      database = await probeDatabase(connectionString);
    } catch {
      database = "error";
    }
  }

  const ready = TOPIC_COUNT > 0;
  const body = HealthResponseSchema.parse({
    status: ready ? "ok" : "degraded",
    ready,
    mode: liveModeEnabled() ? "live-enabled" : "offline",
    checks: {
      database,
      static_content: ready ? "ok" : "unavailable",
    },
    map_count: MAP_COUNT,
    topic_count: TOPIC_COUNT,
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });

  return NextResponse.json(body, {
    status: ready ? 200 : 503,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
