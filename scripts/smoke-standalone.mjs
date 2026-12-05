import { readdir, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join, relative, sep } from "node:path";
import { OFFLINE_SERVER_ENV } from "./offline-server-env.mjs";

const root = process.cwd();
const standaloneDir = join(root, ".next", "standalone");
const staticDir = join(standaloneDir, ".next", "static");
const port = process.env.SMOKE_PORT ?? "3217";
const origin = `http://127.0.0.1:${port}`;

async function firstFile(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isFile()) return path;
    if (entry.isDirectory()) {
      const nested = await firstFile(path);
      if (nested) return nested;
    }
  }
  return null;
}

async function waitForReady(child, logs) {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Standalone server exited before readiness.\n${logs()}`);
    }
    try {
      const response = await fetch(`${origin}/api/health`, {
        signal: AbortSignal.timeout(1_000),
      });
      if (response.ok) return response;
    } catch {
      // Server has not bound its socket yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Timed out waiting for standalone readiness.\n${logs()}`);
}

await stat(join(standaloneDir, "server.js"));
await stat(join(standaloneDir, "public", "icon.png"));
await stat(staticDir);

const childEnv = {
  ...process.env,
  ...OFFLINE_SERVER_ENV,
  HOSTNAME: "127.0.0.1",
  PORT: port,
};

const child = spawn(process.execPath, ["server.js"], {
  cwd: standaloneDir,
  env: childEnv,
  stdio: ["ignore", "pipe", "pipe"],
});

let output = "";
child.stdout.on("data", (chunk) => (output += chunk));
child.stderr.on("data", (chunk) => (output += chunk));

try {
  const healthResponse = await waitForReady(child, () => output);
  const health = await healthResponse.json();
  if (health.status !== "ok" || health.mode !== "offline" || health.checks?.database !== "unconfigured") {
    throw new Error(`Unexpected health payload: ${JSON.stringify(health)}`);
  }

  const publicResponse = await fetch(`${origin}/icon.png`);
  if (!publicResponse.ok) throw new Error("Standalone public asset returned non-200.");

  const staticFile = await firstFile(staticDir);
  if (!staticFile) throw new Error("No standalone static asset was found.");
  const staticPath = relative(staticDir, staticFile).split(sep).join("/");
  const staticResponse = await fetch(`${origin}/_next/static/${staticPath}`);
  if (!staticResponse.ok) throw new Error("Standalone Next static asset returned non-200.");

  const pageResponse = await fetch(origin);
  if (!pageResponse.ok) throw new Error("Standalone homepage returned non-200.");

  const head = (await pageResponse.text()).split("</head>", 1)[0];
  if (!/<link [^>]*rel="preload"[^>]*href="\/home-film\/v1\/[^"]+\/still-0-m\.webp"/.test(head)) {
    throw new Error("Standalone homepage head is missing the mobile poster preload.");
  }

  const apiResponse = await fetch(`${origin}/api/v1`);
  if (!apiResponse.ok) throw new Error("Standalone public API returned non-200.");

  const analyzeResponse = await fetch(`${origin}/api/analyze`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "standalone-smoke-analyze",
    },
    body: JSON.stringify({
      content:
        "Rent control protects tenants from being priced out. Economists answer that it reduces supply and landlords stop maintaining buildings.",
      contentType: "conversation",
    }),
  });
  if (!analyzeResponse.ok) {
    throw new Error(`Standalone map lane returned ${analyzeResponse.status}.`);
  }
  // The paste flow's map lane: offline keyword matching, nothing stored.
  const analysis = await analyzeResponse.json();
  if (
    analysis.maps?.status !== "matched" ||
    analysis.maps?.match?.id !== "rent-control-effectiveness" ||
    !Array.isArray(analysis.maps?.closest)
  ) {
    throw new Error(`Unexpected map lane payload: ${JSON.stringify(analysis)}`);
  }

  for (const path of [
    "/api/verdict-card/nuclear-energy-safety",
    "/api/analysis/d9428888-122b-11e1-b85c-61cd3cbb3210",
    "/api/debate", "/api/debate/stream", "/api/debate/persist",
    "/api/judge", "/api/moltbook", "/api/topic-views",
  ]) {
    const response = await fetch(`${origin}${path}`);
    if (response.status !== 404) {
      throw new Error(`Retired endpoint ${path} returned ${response.status}.`);
    }
  }

  if (/\[db\]|persistence skipped|degraded JWT mode/i.test(output)) {
    throw new Error(`Offline standalone unexpectedly initialized an optional service.\n${output}`);
  }

  console.log(
    `Standalone smoke passed on ${origin}: health, homepage, assets, API v1, offline analysis, and retired API routes.`,
  );
} finally {
  if (child.exitCode === null) child.kill("SIGTERM");
  const stopped =
    child.exitCode !== null
      ? { code: child.exitCode, signal: child.signalCode }
      : await Promise.race([
          new Promise((resolve) =>
            child.once("exit", (code, signal) => resolve({ code, signal })),
          ),
          new Promise((resolve) => {
            const timeout = setTimeout(() => resolve(null), 10_000);
            timeout.unref();
          }),
        ]);
  if (!stopped) {
    child.kill("SIGKILL");
    throw new Error("Standalone server did not stop within 10s of SIGTERM.");
  }
}
