/**
 * In-process stand-ins for @upstash/redis and @upstash/ratelimit. No network, no credentials.
 * They record every call so tests can assert key names, TTLs and that no raw personal data is
 * written. They model the documented behaviour the app relies on (SET NX PX, DEL, a sliding window
 * and the library's `reason: "timeout"`); they are not a test of Upstash itself.
 */
export type Mode = "ok" | "error" | "timeout" | "hang";

export const upstash = {
  mode: "ok" as Mode,
  /** Operations that never answer, to exercise the app's own timeout. */
  hangOps: new Set<string>(),
  store: new Map<string, { value: unknown; expiresAt: number }>(),
  calls: [] as { op: string; args: unknown[] }[],
  constructed: [] as Record<string, unknown>[],
  limiters: [] as { prefix: string; tokens: number; window: string; analytics: unknown; timeout: unknown }[],
  reset() {
    this.mode = "ok";
    this.hangOps.clear();
    this.store.clear();
    this.calls = [];
    this.constructed = [];
    this.limiters = [];
  },
  live(key: string) {
    const entry = this.store.get(key);
    if (entry && entry.expiresAt <= Date.now()) this.store.delete(key);
    return this.store.get(key);
  },
};

function gate<T>(fn: () => T, op?: string): Promise<T> {
  if (upstash.mode === "error") return Promise.reject(new Error("connect ECONNREFUSED"));
  if (upstash.mode === "hang" || (op && upstash.hangOps.has(op))) return new Promise<T>(() => {});
  return Promise.resolve(fn());
}

export class FakeRedis {
  constructor(config: Record<string, unknown>) {
    upstash.constructed.push(config);
  }

  set(key: string, value: unknown, options: { nx?: boolean; px?: number }) {
    upstash.calls.push({ op: "set", args: [key, value, options] });
    return gate(() => {
      if (options.nx && upstash.live(key)) return null;
      upstash.store.set(key, { value, expiresAt: Date.now() + (options.px ?? Number.POSITIVE_INFINITY) });
      return "OK";
    }, "set");
  }

  del(key: string) {
    upstash.calls.push({ op: "del", args: [key] });
    return gate(() => (upstash.store.delete(key) ? 1 : 0));
  }
}

const parseWindow = (window: string) => Number.parseInt(window, 10) * 60 * 1000;

export class FakeRatelimit {
  private readonly prefix: string;
  private readonly tokens: number;
  private readonly windowMs: number;

  static slidingWindow(tokens: number, window: string) {
    return { tokens, window };
  }

  constructor(config: { prefix: string; limiter: { tokens: number; window: string }; analytics?: boolean; timeout?: number }) {
    this.prefix = config.prefix;
    this.tokens = config.limiter.tokens;
    this.windowMs = parseWindow(config.limiter.window);
    upstash.limiters.push({ prefix: config.prefix, ...config.limiter, analytics: config.analytics, timeout: config.timeout });
  }

  limit(identifier: string) {
    const key = `${this.prefix}:${identifier}`;
    upstash.calls.push({ op: "limit", args: [key] });
    // Like the real library: on timeout it reports success, with reason "timeout".
    if (upstash.mode === "timeout") return Promise.resolve({ success: true, limit: this.tokens, remaining: this.tokens, reset: 0, reason: "timeout" });
    return gate(() => {
      const now = Date.now();
      const entry = upstash.live(key);
      const hits = ((entry?.value as number[]) ?? []).filter((t) => now - t < this.windowMs);
      const success = hits.length < this.tokens;
      if (success) hits.push(now);
      // The real sliding window keeps keys for about two windows; model the same expiry.
      upstash.store.set(key, { value: hits, expiresAt: now + this.windowMs * 2 + 1000 });
      return { success, limit: this.tokens, remaining: Math.max(0, this.tokens - hits.length), reset: now + this.windowMs };
    });
  }
}
