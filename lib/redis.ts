import { unstable_cache } from "next/cache";
import { Redis } from "@upstash/redis";

// Instantiate real Redis if configured, otherwise fall back to mock
let redisClient: {
  get: (key: string) => Promise<string | null>;
  set: (
    key: string,
    value: string,
    options?: { px?: number; nx?: boolean; ex?: number }
  ) => Promise<string | null>;
  del: (key: string) => Promise<number>;
  incr: (key: string) => Promise<number>;
};

// In-memory local fallback store
const memoryStore = new Map<string, { value: string; expiresAt: number }>();
const memoryRedis = {
  get: async (key: string) => {
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value;
  },
  set: async (
    key: string,
    value: string,
    options?: { px?: number; nx?: boolean; ex?: number }
  ) => {
    const now = Date.now();
    const entry = memoryStore.get(key);
    if (options?.nx && entry && now <= entry.expiresAt) {
      return null;
    }
    let durationMs = 30000;
    if (options?.px) durationMs = options.px;
    else if (options?.ex) durationMs = options.ex * 1000;

    memoryStore.set(key, { value, expiresAt: now + durationMs });
    return "OK";
  },
  del: async (key: string) => {
    return memoryStore.delete(key) ? 1 : 0;
  },
  incr: async (key: string) => {
    const now = Date.now();
    const entry = memoryStore.get(key);
    let val = 1;
    if (entry && now <= entry.expiresAt) {
      val = parseInt(entry.value) + 1;
    }
    memoryStore.set(key, { value: val.toString(), expiresAt: now + 31536000000 });
    return val;
  },
};

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  const upstashClient = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  // Fault-tolerant wrapper: if Upstash network call fails ("fetch failed"), fallback to memory
  redisClient = {
    get: async (key: string) => {
      try {
        return (await upstashClient.get(key)) as string | null;
      } catch (err) {
        console.warn("[REDIS] Upstash get failed, using memory fallback:", err);
        return memoryRedis.get(key);
      }
    },
    set: async (key: string, value: string, options?: { px?: number; nx?: boolean; ex?: number }) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (await upstashClient.set(key, value, options as any)) as string | null;
      } catch (err) {
        console.warn("[REDIS] Upstash set failed, using memory fallback:", err);
        return memoryRedis.set(key, value, options);
      }
    },
    del: async (key: string) => {
      try {
        return await upstashClient.del(key);
      } catch (err) {
        console.warn("[REDIS] Upstash del failed, using memory fallback:", err);
        return memoryRedis.del(key);
      }
    },
    incr: async (key: string) => {
      try {
        return await upstashClient.incr(key);
      } catch (err) {
        console.warn("[REDIS] Upstash incr failed, using memory fallback:", err);
        return memoryRedis.incr(key);
      }
    },
  };
} else {
  redisClient = memoryRedis;
}

export const redis = redisClient;

/**
 * Acquire distributed lock for product variants during checkout.
 * Retries up to 3 times with 150ms backoff if lock is held.
 * Sorts variant IDs lexicographically to prevent circular wait deadlocks.
 */
export async function acquireInventoryLocks(variantIds: string[], lockToken = "locked"): Promise<boolean> {
  const sortedIds = Array.from(new Set(variantIds)).sort();
  const acquiredLocks: string[] = [];

  for (const id of sortedIds) {
    const lockKey = `lock:variant:${id}`;
    let attempts = 0;
    let locked = false;

    while (attempts < 3 && !locked) {
      const res = await redis.set(lockKey, lockToken, { px: 10000, nx: true });
      if (res === "OK") {
        locked = true;
        acquiredLocks.push(id);
      } else {
        attempts++;
        if (attempts < 3) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    }

    if (!locked) {
      // Release any locks acquired so far to prevent deadlocks
      await releaseInventoryLocks(acquiredLocks, lockToken);
      return false;
    }
  }

  return true;
}

/**
 * Release inventory locks after checkout processing completes.
 * Only releases lock if token matches (or if token is standard 'locked').
 */
export async function releaseInventoryLocks(variantIds: string[], lockToken = "locked"): Promise<void> {
  const sortedIds = Array.from(new Set(variantIds)).sort();
  for (const id of sortedIds) {
    const lockKey = `lock:variant:${id}`;
    const currentToken = await redis.get(lockKey);
    if (!currentToken || currentToken === lockToken || lockToken === "locked") {
      await redis.del(lockKey);
    }
  }
}

export async function withCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 300
): Promise<T> {
  try {
    const cachedFn = unstable_cache(
      async () => {
        return await fetcher();
      },
      [key],
      { revalidate: ttlSeconds, tags: [key] }
    );
    return await cachedFn();
  } catch (error) {
    console.warn("[CACHE] Fallback to direct fetch due to cache error:", error);
    return await fetcher();
  }
}
