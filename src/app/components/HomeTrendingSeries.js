import {
  getFeempipoTrendingEpisodes,
  getFeempipoYdrPlaylistWatchUrl,
  getYouTubePosterCandidates,
} from "../../lib/feempipoTrendingRss";
import HomeTrendingSeriesPanel from "./HomeTrendingSeriesPanel";

/**
 * Movie shown in "Trending Now". Set to `null` to go back to the
 * Young, Dumb and Reckless series episodes.
 */
const TRENDING_FEATURED_MOVIE = {
  videoId: "cL8Ln7Sar94",
  title: "Love and Second Chances",
  meta: "Latest 2026 Nigerian movie • Ray Adeka • Chioma Nwosu • Izzy Besta",
};

function getFeaturedMovieEpisodes(movie) {
  const thumbnailCandidates = getYouTubePosterCandidates(movie.videoId);
  return [
    {
      videoId: movie.videoId,
      title: movie.title,
      meta: movie.meta,
      thumbnail: thumbnailCandidates[0],
      thumbnailCandidates,
      watchUrl: `https://www.youtube.com/watch?v=${movie.videoId}`,
    },
  ];
}

export default async function HomeTrendingSeries() {
  const episodes = TRENDING_FEATURED_MOVIE
    ? getFeaturedMovieEpisodes(TRENDING_FEATURED_MOVIE)
    : await getFeempipoTrendingEpisodes({ limit: 3 });
  if (!episodes.length) return null;

  const viewAllHref = TRENDING_FEATURED_MOVIE
    ? episodes[0].watchUrl
    : getFeempipoYdrPlaylistWatchUrl();
  const viewAllLabel = TRENDING_FEATURED_MOVIE ? "Watch on YouTube" : undefined;
  const subtitle = TRENDING_FEATURED_MOVIE
    ? "The new Feempipo movie everyone is watching"
    : undefined;
  const count = episodes.length;

  // Movie: the panel itself places the poster in a desktop column.
  const gridClass = TRENDING_FEATURED_MOVIE
    ? "grid grid-cols-1"
    : count <= 1
      ? "grid grid-cols-1 gap-6 sm:gap-8 lg:mx-auto lg:max-w-4xl lg:gap-10"
      : count === 2
        ? "grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10 lg:gap-12"
        : "grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3 lg:gap-10";

  return (
    <section className="overflow-hidden px-3 py-12 sm:px-6 sm:py-20 md:py-24 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <HomeTrendingSeriesPanel
          episodes={episodes}
          gridClass={gridClass}
          viewAllHref={viewAllHref}
          subtitle={subtitle}
          viewAllLabel={viewAllLabel}
          variant={TRENDING_FEATURED_MOVIE ? "movie" : "series"}
        />
      </div>
    </section>
  );
}
