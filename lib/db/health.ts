import postgres from "postgres";

export const HEALTH_CACHE_TTL_MS = 5000;

let cachedProbe: {
  connectionString: string;
  result: Promise<"ok" | "error">;
  expiresAt: number;
} | undefined;

export function resetDatabaseHealthCacheForTests() {
  cachedProbe = undefined;
}

/** Share the in-flight probe and reuse its result briefly after it resolves. */
export function probeDatabase(connectionString: string): Promise<"ok" | "error"> {
  if (cachedProbe?.connectionString === connectionString && Date.now() < cachedProbe.expiresAt) {
    return cachedProbe.result;
  }

  const probe = {
    connectionString,
    expiresAt: Infinity,
    result: selectOne(connectionString).then((status) => {
      probe.expiresAt = Date.now() + HEALTH_CACHE_TTL_MS;
      return status;
    }),
  };
  cachedProbe = probe;
  return probe.result;
}

async function selectOne(connectionString: string): Promise<"ok" | "error"> {
  let client: ReturnType<typeof postgres> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    client = postgres(connectionString, {
      max: 1,
      connect_timeout: 1,
      fetch_types: false,
    });
    return await Promise.race([
      client`SELECT 1`.then(() => "ok" as const),
      new Promise<"error">((resolve) => {
        timer = setTimeout(() => resolve("error"), 1500);
      }),
    ]);
  } catch {
    return "error";
  } finally {
    clearTimeout(timer);
    // Force-close even when the socket or query failed to respond.
    void client?.end({ timeout: 0 }).catch(() => {});
  }
}
