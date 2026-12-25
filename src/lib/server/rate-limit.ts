import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const MICRODOLLARS_PER_USD = 1_000_000;
const DEFAULT_DAILY_CAP_USD = 5.0;
const DEFAULT_RESERVATION_USD = 0.005; // Conservative worst-case cost per single intake call

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function getDailyCapMicrodollars(): number {
  const raw = Number(process.env.DAILY_LLM_SPEND_CAP_USD ?? DEFAULT_DAILY_CAP_USD);
  const usd = Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_DAILY_CAP_USD;
  return Math.round(usd * MICRODOLLARS_PER_USD);
}

function getTodayKey(): string {
  const day = new Date().toISOString().slice(0, 10);
  return `tokentrim:llm_spend:${day}`;
}

// Local in-memory fallback when Upstash Redis is not configured (local dev / tests)
const localRateBuckets = new Map<string, { count: number; resetAt: number }>();
const localSpendByDay = new Map<string, number>();

export function resetLocalLimitersForTests(): void {
  localRateBuckets.clear();
  localSpendByDay.clear();
}

export async function checkRateLimit(
  identifier: string,
  limit = 5,
  windowMs = 60_000
): Promise<{ allowed: boolean; remaining: number }> {
  const redis = getRedisClient();
  if (redis) {
    const ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${Math.round(windowMs / 1000)} s`),
      prefix: "tokentrim:rl",
    });
    const res = await ratelimit.limit(identifier);
    return { allowed: res.success, remaining: res.remaining };
  }

  const now = Date.now();
  const existing = localRateBuckets.get(identifier);
  if (!existing || now > existing.resetAt) {
    localRateBuckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count };
}

export async function reserveDailyLlmSpend(
  estimatedUsd = DEFAULT_RESERVATION_USD
): Promise<{ allowed: boolean; spentUsd: number; capUsd: number }> {
  const capMicro = getDailyCapMicrodollars();
  const reserveMicro = Math.max(1, Math.round(estimatedUsd * MICRODOLLARS_PER_USD));
  const key = getTodayKey();
  const redis = getRedisClient();

  if (redis) {
    const nextTotal = await redis.incrby(key, reserveMicro);
    if (nextTotal === reserveMicro) {
      await redis.expire(key, 60 * 60 * 48);
    }
    if (nextTotal > capMicro) {
      // Roll back our reservation so failed requests don't inflate the counter
      await redis.decrby(key, reserveMicro);
      return {
        allowed: false,
        spentUsd: (nextTotal - reserveMicro) / MICRODOLLARS_PER_USD,
        capUsd: capMicro / MICRODOLLARS_PER_USD,
      };
    }
    return {
      allowed: true,
      spentUsd: nextTotal / MICRODOLLARS_PER_USD,
      capUsd: capMicro / MICRODOLLARS_PER_USD,
    };
  }

  const current = localSpendByDay.get(key) ?? 0;
  if (current + reserveMicro > capMicro) {
    return {
      allowed: false,
      spentUsd: current / MICRODOLLARS_PER_USD,
      capUsd: capMicro / MICRODOLLARS_PER_USD,
    };
  }
  const next = current + reserveMicro;
  localSpendByDay.set(key, next);
  return {
    allowed: true,
    spentUsd: next / MICRODOLLARS_PER_USD,
    capUsd: capMicro / MICRODOLLARS_PER_USD,
  };
}
