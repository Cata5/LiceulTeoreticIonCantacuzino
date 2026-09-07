import "server-only";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
};

type BucketEntry = {
  count: number;
  resetAt: number;
};

const MAX_BUCKETS = 5000;
const buckets = new Map<string, BucketEntry>();

function cleanupExpiredBuckets(now: number) {
  if (buckets.size < 500) {
    return;
  }

  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }

  if (buckets.size >= MAX_BUCKETS) {
    const keysToDelete = buckets.size - Math.floor(MAX_BUCKETS * 0.8);
    let count = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      count += 1;
      if (count >= keysToDelete) {
        break;
      }
    }
  }
}

export function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): RateLimitResult {
  const now = Date.now();
  cleanupExpiredBuckets(now);

  const existing = buckets.get(options.key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(options.key, {
      count: 1,
      resetAt: now + options.windowMs,
    });

    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
      limit: options.limit,
    };
  }

  existing.count += 1;

  const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  const remaining = Math.max(0, options.limit - existing.count);

  if (existing.count > options.limit) {
    return {
      allowed: false,
      remaining,
      retryAfterSeconds,
      limit: options.limit,
    };
  }

  return {
    allowed: true,
    remaining,
    retryAfterSeconds,
    limit: options.limit,
  };
}
