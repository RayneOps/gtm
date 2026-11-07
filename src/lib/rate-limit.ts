import "server-only";

/**
 * Per-client rate limiting and duplicate-submission detection for the enquiry form.
 *
 * Backends (see `abuseProtectionBackend`):
 * - "upstash": UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set. State is shared across
 *   all Vercel instances. Required in production.
 * - "memory": per-process maps. Used automatically in development and tests, and in a production
 *   build only when RATE_LIMIT_ALLOW_MEMORY_FALLBACK=true (local E2E). Never on Vercel production.
 * - "unavailable": production without Upstash. The enquiry endpoint returns 503 and sends nothing.
 *
 * Fail closed: if Upstash errors or times out where memory is not allowed, the result is
 * "unavailable", never "allowed". (@upstash/ratelimit itself allows a request on timeout, so its
 * `reason: "timeout"` is treated as unavailable.)
 *
 * Every key starts with `rayneops:gtm:` so GTM can share one Upstash database with the Solutions
 * site (`rayneops:solutions:`) without collisions. Keys hold only hashes and counters: the caller
 * passes a hashed IP and a hashed fingerprint, never raw enquiry text or a raw IP.
 */
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MINUTES } from "@/lib/config/limits";

export const KEY_PREFIX = "rayneops:gtm";
export const RATE_LIMIT_PREFIX = `${KEY_PREFIX}:rl`;
export const DUPLICATE_PREFIX = `${KEY_PREFIX}:dedupe`;
/** Longest we wait for Upstash before treating it as unavailable. */
export const UPSTASH_TIMEOUT_MS = 3000;

const WINDOW_MS = RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;
const MAX_REQUESTS = RATE_LIMIT_MAX_REQUESTS;
const DUPLICATE_WINDOW_MS = DUPLICATE_WINDOW_MINUTES * 60 * 1000;

export type Backend = "upstash" | "memory" | "unavailable";
export type RateLimitResult = "allowed" | "limited" | "unavailable";
export type SubmissionResult = "new" | "duplicate" | "unavailable";

type Env = Record<string, string | undefined>;

/** In-memory limits are allowed in development and tests, or when explicitly enabled outside Vercel production. */
export function memoryFallbackAllowed(env: Env = process.env): boolean {
  if (env.VERCEL_ENV === "production") return false;
  if (env.NODE_ENV !== "production") return true;
  return env.RATE_LIMIT_ALLOW_MEMORY_FALLBACK?.trim().toLowerCase() === "true";
}

function upstashCredentials(env: Env): { url: string; token: string } | null {
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? { url, token } : null;
}

export function abuseProtectionBackend(env: Env = process.env): Backend {
  if (upstashCredentials(env)) return "upstash";
  return memoryFallbackAllowed(env) ? "memory" : "unavailable";
}

let redis: Redis | null | undefined;
const limiters = new Map<string, Ratelimit>();
const hits = new Map<string, number[]>();
const recent = new Map<string, number>();

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const credentials = upstashCredentials(process.env);
  try {
    // Few retries: a slow store should fail fast to a clear 503, not hang the request.
    redis = credentials ? new Redis({ ...credentials, retry: { retries: 1, backoff: () => 100 } }) : null;
  } catch {
    redis = null;
  }
  return redis;
}

function limiterFor(scope: string, client: Redis): Ratelimit {
  let limiter = limiters.get(scope);
  if (!limiter) {
    // analytics stays off: Upstash must not build usage statistics about visitors.
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(MAX_REQUESTS, `${RATE_LIMIT_WINDOW_MINUTES} m`),
      prefix: `${RATE_LIMIT_PREFIX}:${scope}`,
      analytics: false,
      timeout: UPSTASH_TIMEOUT_MS,
    });
    limiters.set(scope, limiter);
  }
  return limiter;
}

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("upstash timeout")), UPSTASH_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function memoryRateLimit(key: string, scope: string): RateLimitResult {
  const now = Date.now();
  const id = `${scope}:${key}`;
  const timestamps = (hits.get(id) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS) {
    hits.set(id, timestamps);
    return "limited";
  }
  timestamps.push(now);
  hits.set(id, timestamps);
  return "allowed";
}

function memoryClaim(fingerprint: string): SubmissionResult {
  const now = Date.now();
  const last = recent.get(fingerprint);
  if (last && now - last < DUPLICATE_WINDOW_MS) return "duplicate";
  recent.set(fingerprint, now);
  return "new";
}

/** `key` must already be pseudonymous (the route passes a hash of the client IP). */
export async function checkRateLimit(key: string, scope: string): Promise<RateLimitResult> {
  const client = getRedis();
  if (client) {
    try {
      const result = await limiterFor(scope, client).limit(key);
      if (result.reason !== "timeout") return result.success ? "allowed" : "limited";
    } catch {
      // Reported below as unavailable unless memory limits are allowed here.
    }
  }
  return memoryFallbackAllowed() ? memoryRateLimit(key, scope) : "unavailable";
}

/** Records a submission fingerprint. "duplicate" if the same one arrived in the last two minutes. */
export async function claimSubmission(fingerprint: string): Promise<SubmissionResult> {
  const client = getRedis();
  if (client) {
    try {
      const result = await withTimeout(client.set(`${DUPLICATE_PREFIX}:${fingerprint}`, 1, { nx: true, px: DUPLICATE_WINDOW_MS }));
      return result === null ? "duplicate" : "new";
    } catch {
      // Reported below as unavailable unless memory is allowed here.
    }
  }
  return memoryFallbackAllowed() ? memoryClaim(fingerprint) : "unavailable";
}

/** Forgets a fingerprint, used when a send fails so the visitor can retry at once. */
export async function releaseSubmission(fingerprint: string): Promise<void> {
  recent.delete(fingerprint);
  const client = getRedis();
  if (!client) return;
  try {
    await withTimeout(client.del(`${DUPLICATE_PREFIX}:${fingerprint}`));
  } catch {
    // Expires on its own after two minutes.
  }
}

/** Clears in-memory state and the cached client. Tests only. */
export function resetRateLimitsForTests() {
  hits.clear();
  recent.clear();
  redis = undefined;
  limiters.clear();
}
