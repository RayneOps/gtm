import { NextResponse } from "next/server";

import { MAX_BODY_KILOBYTES } from "@/lib/config/limits";

export const MAX_JSON_BYTES = MAX_BODY_KILOBYTES * 1024;

export function jsonError(status: number, code: string, message: string, fieldErrors?: Record<string, string[] | undefined>) {
  return NextResponse.json({ ok: false, code, message, ...(fieldErrors ? { fieldErrors } : {}) }, { status });
}

export function clientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Rejects browser POSTs from other origins. Requests without an Origin header (server-to-server,
 * some privacy tools) are allowed through and still face validation and rate limits.
 */
export function isCrossOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return true;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function readBoundedText(request: Request): Promise<{ ok: true; text: string } | { ok: false }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_JSON_BYTES) return { ok: false };
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_JSON_BYTES) return { ok: false };
  return { ok: true, text };
}

export function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}
