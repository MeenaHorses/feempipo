import { youtubeRssFetchOptions as defaultFetchOptions } from "./youtubeCache";
import { getPlaylistVideosPage } from "./youtube";

// Playlist ID only: strip share-link extras such as "&si=...".
const FEEMPIPO_YDR_PLAYLIST_ID = "PLPclIVVBpATU";
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${FEEMPIPO_YDR_PLAYLIST_ID}`;

/** Prefer i.ytimg.com — matches YouTube CDN; order: max → SD (16:9) → HQ. */
export function getYouTubePosterCandidates(videoId) {
  const id = String(videoId || "").trim();
  if (!id) return [];
  const base = `https://i.ytimg.com/vi/${id}`;
  return [
    `${base}/maxresdefault.jpg`,
    `${base}/sddefault.jpg`,
    `${base}/hqdefault.jpg`,
  ];
}

/**
 * Oldest first. Last resort if both RSS and the Data API fail, so these must be
 * videos that are actually in the current playlist: update this list whenever
 * FEEMPIPO_YDR_PLAYLIST_ID changes, or the section shows broken thumbnails.
 */
const FALLBACK_EPISODES_RAW = [
  { videoId: "Z6aZy_Dzoug", title: "YOUNG, DUMB AND RECKLESS - Part 1" },
  { videoId: "uZnAK9YucT0", title: "YOUNG, DUMB AND RECKLESS - Part 2" },
  { videoId: "MoBJiRN6ilg", title: "YOUNG, DUMB AND RECKLESS - Part 3" },
  { videoId: "wmz0k3la6ko", title: "YOUNG, DUMB AND RECKLESS - Part 4" },
];

function withWatchUrl(episodes) {
  return episodes.map((e) => {
    const candidates = getYouTubePosterCandidates(e.videoId);
    return {
      ...e,
      thumbnail: candidates[0] || e.thumbnail,
      thumbnailCandidates: candidates.length
        ? candidates
        : e.thumbnail
          ? [e.thumbnail]
          : [],
      watchUrl: `https://www.youtube.com/watch?v=${e.videoId}&list=${FEEMPIPO_YDR_PLAYLIST_ID}`,
    };
  });
}

async function fetchFromRss(fetchOptions) {
  try {
    const res = await fetch(RSS_URL, fetchOptions);
    if (!res.ok) return [];
    const xml = await res.text();
    const episodes = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let m;
    while ((m = entryRegex.exec(xml)) !== null) {
      const block = m[1];
      const videoId = block
        .match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]
        ?.trim();
      const title = block.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
      const published = block
        .match(/<published>([^<]+)<\/published>/)?.[1]
        ?.trim();
      if (videoId && title) {
        episodes.push({ videoId, title, publishedAt: published || "" });
      }
    }
    return episodes;
  } catch {
    return [];
  }
}

/** YouTube's RSS feeds often refuse requests from cloud hosts; the Data API doesn't. */
async function fetchFromApi(fetchOptions) {
  const page = await getPlaylistVideosPage(
    FEEMPIPO_YDR_PLAYLIST_ID,
    null,
    50,
    fetchOptions,
  ).catch(() => null);
  return (page?.episodes || []).map((e) => ({
    videoId: e.id,
    title: e.title,
    publishedAt: e.publishedAt || "",
  }));
}

/**
 * "Young, Dumb and Reckless" playlist entries: public RSS first (no API key),
 * then the YouTube Data API, then the static fallback list.
 * Sorted oldest-first so Part 1 appears before Part 2.
 */
export async function getFeempipoTrendingEpisodes({
  limit = 4,
  fetchOptions = defaultFetchOptions,
} = {}) {
  let episodes = await fetchFromRss(fetchOptions);
  if (!episodes.length) episodes = await fetchFromApi(fetchOptions);

  episodes.sort((a, b) => {
    const ta = Date.parse(a.publishedAt) || 0;
    const tb = Date.parse(b.publishedAt) || 0;
    return ta - tb;
  });

  const sliced = episodes.slice(0, Math.min(Math.max(1, limit), 50));
  if (sliced.length) return withWatchUrl(sliced);

  return withWatchUrl(FALLBACK_EPISODES_RAW).slice(0, limit);
}

export function getFeempipoYdrPlaylistWatchUrl() {
  return `https://www.youtube.com/playlist?list=${FEEMPIPO_YDR_PLAYLIST_ID}`;
}

export { FEEMPIPO_YDR_PLAYLIST_ID };
