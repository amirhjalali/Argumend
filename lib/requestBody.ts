import { NextResponse } from "next/server";

export class PayloadTooLargeError extends Error {}

/** Read at most the route's byte budget, even when Content-Length is absent. */
export async function readBody(request: Request, maxBytes: number): Promise<ArrayBuffer> {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    throw new PayloadTooLargeError();
  }

  const reader = request.body?.getReader();
  if (!reader) return new ArrayBuffer(0);

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        throw new PayloadTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  return JSON.parse(new TextDecoder().decode(await readBody(request, maxBytes)));
}

export function payloadTooLarge(requestId?: string): NextResponse {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (requestId) headers.set("x-request-id", requestId);
  return NextResponse.json(
    { error: "Payload too large.", code: "PAYLOAD_TOO_LARGE", ...(requestId && { requestId }) },
    { status: 413, headers },
  );
}
