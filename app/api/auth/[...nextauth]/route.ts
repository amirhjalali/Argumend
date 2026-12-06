import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth";
import { PayloadTooLargeError, payloadTooLarge, readBody } from "@/lib/requestBody";

export const { GET } = handlers;

export async function POST(request: NextRequest) {
  let body: ArrayBuffer;
  try {
    body = await readBody(request, 64 * 1024);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return payloadTooLarge();
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  return handlers.POST(new NextRequest(request.url, {
    method: request.method,
    headers: request.headers,
    signal: request.signal,
    body: request.body ? body : undefined,
  }));
}
