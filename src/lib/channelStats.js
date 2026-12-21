import { unstable_cache } from "next/cache";
import { Redis } from "@upstash/redis";
import { YOUTUBE_API_SUBSCRIBERS_REVALIDATE_SECONDS } from "./youtubeCache";

/**
 * Subscriber counts for the Movies and YawaSkits pages.
 *
 * - Fetched from the YouTube Data API at most once every 30 days (Next.js cache).
 * - Every good number is also saved in Redis. If a later fetch fails, the last
 *   saved number is used. If nothing is saved yet, null is returned and the
 *   page shows its typed-in fallback.
 */

const cleanEnv = (raw) =>
  typeof raw === "string" ? raw.trim().replace(/^(['"])(.*)\1$/, "$2").trim() : "";

function getRedis() {
  const url = cleanEnv(process.env.UPSTASH_REDIS_REST_URL);
  const token = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);
  if (url && token) return new Redis({ url, token });
  const kvUrl = cleanEnv(process.env.KV_REST_API_URL);
  const kvToken = cleanEnv(process.env.KV_REST_API_TOKEN);
  if (kvUrl && kvToken) return new Redis({ url: kvUrl, token: kvToken });
  return null;
}

const redisKey = (name) => `feempipo:subscribers:${name}`;

async function readLastKnown(name) {
  try {
    const value = Number(await getRedis()?.get(redisKey(name)));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

async function saveLastKnown(name, count) {
  try {
    await getRedis()?.set(redisKey(name), count);
  } catch (error) {
    console.error("Subscriber count: could not save last known value:", error?.message);
  }
}

/** Calls YouTube. Throws on any failure so the failure is never cached. */
async function fetchSubscriberCount({ channelId, handle }) {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) throw new Error("YOUTUBE_API_KEY missing");
  const lookup = channelId
    ? `id=${channelId}`
    : `forHandle=${encodeURIComponent(handle.replace(/^@/, ""))}`;
  const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics&${lookup}&key=${apiKey}`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`YouTube API ${response.status}`);
  const stats = (await response.json())?.items?.[0]?.statistics;
  const count = Number(stats?.subscriberCount);
  if (stats?.hiddenSubscriberCount || !Number.isFinite(count) || count <= 0) {
    throw new Error("Subscriber count unavailable");
  }
  return count;
}

const getCachedCount = unstable_cache(
  async (name, channelId, handle) => {
    const count = await fetchSubscriberCount({ channelId, handle });
    await saveLastKnown(name, count);
    return count;
  },
  ["youtube-subscriber-count"],
  {
    revalidate: YOUTUBE_API_SUBSCRIBERS_REVALIDATE_SECONDS,
    tags: ["youtube-subscribers"],
  },
);

/** Returns a number, or null when neither YouTube nor the saved value is available. */
export async function getSubscriberCount({ name, channelId = "", handle = "" }) {
  try {
    return await getCachedCount(name, channelId, handle);
  } catch (error) {
    console.error(`Subscriber count (${name}) failed, using last known:`, error?.message);
    return readLastKnown(name);
  }
}

/** 285000 -> "285K", 1420000 -> "1.42M" */
export function formatSubscribers(count) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumSignificantDigits: 3,
  }).format(count);
}
