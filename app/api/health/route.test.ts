import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAP_COUNT, TOPIC_COUNT } from "@/data/topicIndex";
import { HEALTH_CACHE_TTL_MS, resetDatabaseHealthCacheForTests } from "@/lib/db/health";
import { GET } from "./route";
import { HealthResponseSchema } from "./_schema";

const { query, close, postgres } = vi.hoisted(() => {
  const query = vi.fn();
  const close = vi.fn();
  const postgres = vi.fn(() => Object.assign(query, { end: close }));
  return { query, close, postgres };
});

vi.mock("postgres", () => ({ default: postgres }));

describe("GET /api/health", () => {
  beforeEach(() => {
    resetDatabaseHealthCacheForTests();
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("ENABLE_DISAGREEMENT_V2", "false");
    vi.clearAllMocks();
    close.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("reports static-content readiness without probing optional services", async () => {
    vi.stubEnv("ENABLE_LIVE_ANALYZE_API", "false");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_ANALYZE_API", "false");
    vi.stubEnv("ENABLE_LIVE_DEBATE_API", "false");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_DEBATE_API", "false");
    vi.stubEnv("ENABLE_LIVE_JUDGING_API", "false");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_JUDGING_API", "false");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(postgres).not.toHaveBeenCalled();
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(HealthResponseSchema.safeParse(body).success).toBe(true);
    expect(body).toMatchObject({
      status: "ok",
      ready: true,
      mode: "offline",
      checks: { static_content: "ok", database: "unconfigured" },
      map_count: MAP_COUNT,
      topic_count: TOPIC_COUNT,
    });
  });

  it("checks a configured database with SELECT 1", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example.invalid/test");
    query.mockResolvedValueOnce([]);
    const response = await GET();
    expect((await response.json()).checks.database).toBe("ok");
    expect(query.mock.calls[0][0][0]).toBe("SELECT 1");
    expect(close).toHaveBeenCalledWith({ timeout: 0 });
  });

  it("reports a database failure without exposing the cause", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://user:secret@example.invalid/test");
    query.mockRejectedValueOnce(new Error(process.env.DATABASE_URL));
    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.checks.database).toBe("error");
    expect(JSON.stringify(body)).not.toMatch(/secret|postgres|example.invalid/);
  });

  it("reuses database status within the TTL and probes again after expiry or reset", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example.invalid/test");
    vi.useFakeTimers();
    query.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("Unavailable")).mockResolvedValueOnce([]);
    const databaseStatus = async () => (await (await GET()).json()).checks.database;

    expect(await databaseStatus()).toBe("ok");
    vi.advanceTimersByTime(HEALTH_CACHE_TTL_MS - 1);
    expect(await databaseStatus()).toBe("ok");
    expect(postgres).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(await databaseStatus()).toBe("error");
    expect(await databaseStatus()).toBe("error");
    expect(postgres).toHaveBeenCalledTimes(2);

    resetDatabaseHealthCacheForTests();
    expect(await databaseStatus()).toBe("ok");
    expect(postgres).toHaveBeenCalledTimes(3);
    expect(close).toHaveBeenCalledTimes(3);
  });

  it("bounds a stalled query and shares the connection across concurrent checks", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://example.invalid/test");
    vi.useFakeTimers();
    query.mockReturnValueOnce(new Promise(() => {}));
    const responses = Promise.all([GET(), GET()]);
    await vi.waitFor(() => expect(query).toHaveBeenCalledTimes(1));
    await vi.advanceTimersByTimeAsync(1500);
    for (const response of await responses) {
      expect((await response.json()).checks.database).toBe("error");
    }
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("reports live-enabled mode without requiring a provider call", async () => {
    vi.stubEnv("ENABLE_LIVE_ANALYZE_API", "true");
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.mode).toBe("live-enabled");
  });

  it("does not report backend live mode from public UI flags alone", async () => {
    vi.stubEnv("ENABLE_LIVE_ANALYZE_API", "false");
    vi.stubEnv("ENABLE_LIVE_DEBATE_API", "false");
    vi.stubEnv("ENABLE_LIVE_JUDGING_API", "false");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_ANALYZE_API", "true");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_DEBATE_API", "true");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_LIVE_JUDGING_API", "true");

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.mode).toBe("offline");
  });
});
