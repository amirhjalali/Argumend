// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as analyze } from "./analyze/route";
import { POST as authPost } from "./auth/[...nextauth]/route";
import { POST as feedback } from "./disagreements/[slug]/feedback/route";
import { POST as diagnose } from "./disagreements/analyze/route";
import { POST as publish } from "./disagreements/publish/route";
import { POST as mapReply } from "./map-reply/route";
import { POST as newsletter } from "./newsletter/route";
import { POST as savedTopics } from "./saved-topics/route";
import { POST as assign } from "./study/assign/route";
import { POST as response } from "./study/response/route";
import { POST as subscriptions } from "./topic-subscriptions/route";

const { authHandler } = vi.hoisted(() => ({
  authHandler: vi.fn(async (request: NextRequest) => Response.json({
    csrfToken: (await request.formData()).get("csrfToken"),
    cookie: request.cookies.get("session")?.value,
  })),
}));

vi.mock("@/lib/auth", () => ({
  auth: async () => ({ user: { id: "test-user" } }),
  handlers: { GET: vi.fn(), POST: authHandler },
}));

function post(path: string, body: string, headers?: HeadersInit) {
  return new NextRequest(`http://localhost/api/${path}`, { method: "POST", body, headers });
}

describe("POST body limits", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "postgres://example.invalid/test");
    vi.stubEnv("ENABLE_DISAGREEMENT_PUBLISHING", "true");
    vi.stubEnv("REPORT_PUBLICATION_SECRET", "test");
    vi.stubEnv("ENABLE_DISAGREEMENT_V2", "true");
    vi.stubEnv("ENABLE_STUDY_RESPONSES", "true");
    vi.stubEnv("NEXT_PUBLIC_ENABLE_AUTH", "true");
    vi.stubEnv("ENABLE_JEV_MAP_REPLY", "true");
    vi.stubEnv("ARGUMEND_JEV_PROVIDER", "fake");
    authHandler.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["analyze", analyze, 128],
    ["auth/signin/google", authPost, 64],
    ["disagreements/example/feedback", (req: NextRequest) =>
      feedback(req, { params: Promise.resolve({ slug: "example" }) }), 16],
    ["disagreements/analyze", diagnose, 128],
    ["disagreements/publish", publish, 512],
    ["map-reply", mapReply, 64],
    ["newsletter", newsletter, 4],
    ["saved-topics", savedTopics, 4],
    ["study/assign", assign, 8],
    ["study/response", response, 8],
    ["topic-subscriptions", subscriptions, 4],
  ] as const)("%s rejects excess UTF-8 bytes even with an absent or understated length", async (path, handler, kib) => {
    const malformed = "é".repeat(kib * 512 + 1);
    for (const headers of [undefined, { "content-length": "1" }]) {
      const result = await handler(post(path, malformed, headers));
      expect(result.status).toBe(413);
      expect(result.headers.get("Cache-Control")).toBe("no-store");
      expect((await result.json()).code).toMatch(
        path === "map-reply" ? /^CONTENT_TOO_LONG$/ : /TOO_LARGE/,
      );
    }
    expect(authHandler).not.toHaveBeenCalled();
  });

  it("rejects an over-limit declared length before consuming the stream", async () => {
    const request = post("newsletter", "{}", { "content-length": "4097" });
    expect((await newsletter(request)).status).toBe(413);
    expect(request.bodyUsed).toBe(false);
  });

  it("cancels an oversized chunked body before pulling its final chunk", async () => {
    const chunks = [new Uint8Array(3072), new Uint8Array(2048), new Uint8Array(1)];
    const cancel = vi.fn();
    const pull = vi.fn((controller: ReadableStreamDefaultController<Uint8Array>) => {
      controller.enqueue(chunks.shift()!);
      if (!chunks.length) controller.close();
    });
    const request = new NextRequest("http://localhost/api/newsletter", {
      method: "POST",
      body: new ReadableStream({ pull, cancel }, { highWaterMark: 0 }),
      duplex: "half",
    });

    expect(request.headers.has("content-length")).toBe(false);
    expect((await newsletter(request)).status).toBe(413);
    expect(cancel).toHaveBeenCalledOnce();
    expect(pull).toHaveBeenCalledTimes(2);
  });

  it("passes a bounded form and cookies to Auth.js", async () => {
    const result = await authPost(post("auth/signin/google", "csrfToken=test%2Ftoken", {
      "content-type": "application/x-www-form-urlencoded",
      cookie: "session=test-session",
    }));
    expect(await result.json()).toEqual({ csrfToken: "test/token", cookie: "test-session" });
  });
});
