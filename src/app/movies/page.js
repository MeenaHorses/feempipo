import Image from "next/image";
import { buildPageMetadata } from "../../lib/seo";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import RevealOnScroll from "../components/RevealOnScroll";
import {
  extractYouTubeVideoId,
  getYouTubeThumb,
  movies,
  toYouTubeWatchUrl,
} from "../../data/media";
import { BRAND_LOGO_PATH } from "../../lib/seo";
import { formatSubscribers, getSubscriberCount } from "../../lib/channelStats";
import { FEEMPIPO_CHANNEL_URL, getPlaylistVideosPage } from "../../lib/youtube";

export const metadata = buildPageMetadata({
  title: "Movies",
  description:
    "Watch premium Nigerian and African movies from Feempipo with powerful storytelling and top production quality.",
  pathname: "/movies",
});

export const dynamic = "force-dynamic";
const FEEMPIPO_MOVIES_PLAYLIST_ID = "PL8TvvF5M4b8NvDATYmZSuHpGlxGOjKGZO";

export default async function MoviesPage() {
  const subscriberCount = await getSubscriberCount({ name: "feempipo", handle: "@feempipo" });
  // Typed-in fallback, used only if YouTube and the saved last number are both unavailable.
  const subscribersLabel = subscriberCount ? formatSubscribers(subscriberCount) : "285K";
  // Fetch up to 50 (same API cost as 12) and show the newest 12, so a new
  // upload appears first even if it was added to the end of the playlist.
  const apiPage = await getPlaylistVideosPage(
    FEEMPIPO_MOVIES_PLAYLIST_ID,
    null,
    50,
  );
  const fallbackDurations = [
    "12:11",
    "09:48",
    "11:55",
    "10:29",
    "13:02",
    "08:54",
    "10:07",
    "12:36",
  ];
  const fallbackMeta = [
    "2.1M views • 2 days ago",
    "1.4M views • 6 days ago",
    "3.0M views • 1 week ago",
    "2.6M views • 2 weeks ago",
    "3.9M views • 3 weeks ago",
    "1.8M views • 1 month ago",
    "2.4M views • 1 month ago",
    "1.1M views • 2 months ago",
  ];
  const fallbackMovies = movies.slice(0, 12).map((movie, index) => ({
    id: extractYouTubeVideoId(movie.url),
    title: movie.title,
    thumbnail: getYouTubeThumb(movie.url),
    duration: fallbackDurations[index] || "10:00",
    meta: fallbackMeta[index] || `${movie.genre} • ${movie.year}`,
  }));
  const hasApiMovies =
    Array.isArray(apiPage?.episodes) && apiPage.episodes.length > 0;
  const displayedMovies = hasApiMovies
    ? [...apiPage.episodes]
        .sort(
          (a, b) =>
            (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0),
        )
        .slice(0, 12)
    : fallbackMovies;

  return (
    <div className="min-h-screen cinematic-page font-display text-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 pb-24 md:px-10">
        <RevealOnScroll>
        <section className="mb-12 flex flex-col gap-8 md:flex-row">
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex size-[4.5rem] shrink-0 items-center justify-center rounded-full border-2 border-brand-gold bg-brand-bg-deep p-2.5">
                <Image
                  src={BRAND_LOGO_PATH}
                  alt=""
                  aria-hidden
                  width={56}
                  height={56}
                  sizes="56px"
                  className="h-full w-full object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
                  Feempipo
                </h1>
                <p className="flex items-center gap-2 font-display text-lg font-semibold text-brand-gold">
                  <span className="material-symbols-outlined text-sm" aria-hidden>
                    verified
                  </span>
                  Official Channel
                </p>
              </div>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed text-brand-text">
              Feempipo is a fast-rising film platform on YouTube, known for
              producing captivating, story-driven movies that stand out from
              typical online content. With over{" "}
              <span className="font-bold text-brand-gold">
                {subscribersLabel} subscribers
              </span>
              , the channel has built a loyal audience through powerful
              storytelling, top-tier editing, and cinematic visuals. Each
              release delivers a unique viewing experience, blending emotion,
              creativity, and high production quality that sets Feempipo apart
              from the standard YouTube movie format.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <a
                href={FEEMPIPO_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gold px-8 py-3 text-base font-bold text-charcoal-900 transition-transform hover:scale-105 sm:w-auto"
              >
                <span className="material-symbols-outlined" aria-hidden>
                  notifications_active
                </span>
                Subscribe
              </a>
              <a
                href="https://www.youtube.com/@feempipo/playlists"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center rounded-xl border border-brand-gold/30 bg-brand-gold/10 px-8 py-3 text-base font-bold text-brand-gold transition-all hover:bg-brand-gold/20 sm:w-auto"
              >
                View Playlists
              </a>
            </div>
          </div>
        </section>
        </RevealOnScroll>

        <RevealOnScroll>
        <section id="recent-movies" className="space-y-6">
          <div className="border-b border-brand-border pb-4">
            <h2 className="text-2xl font-bold text-white">Feature Films</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayedMovies.map((movie) => (
              <article
                key={movie.id || movie.title}
                className="group cursor-pointer"
              >
                <a
                  href={toYouTubeWatchUrl(movie.id || "")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="relative mb-4 aspect-video overflow-hidden rounded-xl">
                    <Image
                      src={movie.thumbnail}
                      unoptimized
                      alt={`${movie.title} movie thumbnail`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="flex size-14 translate-y-4 items-center justify-center rounded-full bg-brand-gold transition-transform group-hover:translate-y-0">
                        <span className="material-symbols-outlined text-3xl text-charcoal-900" aria-hidden>
                          play_arrow
                        </span>
                      </div>
                    </div>
                    <span className="absolute right-2 bottom-2 rounded bg-black/80 px-2 py-1 text-xs font-bold text-white">
                      {movie.duration || "10:00"}
                    </span>
                  </div>
                  <h3 className="line-clamp-2 font-bold text-white transition-colors group-hover:text-brand-gold">
                    {movie.title}
                  </h3>
                  <p className="mt-1 text-sm text-brand-muted">
                    {movie.meta || "recently uploaded"}
                  </p>
                </a>
              </article>
            ))}
          </div>
          <div className="flex justify-center py-8">
            <a
              href="https://www.youtube.com/playlist?list=PL8TvvF5M4b8NvDATYmZSuHpGlxGOjKGZO"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-brand-gold/20 bg-brand-gold/10 px-10 py-3 font-bold text-brand-gold transition-all hover:bg-brand-gold hover:text-charcoal-900"
            >
              More Movies on YouTube
            </a>
          </div>
        </section>
        </RevealOnScroll>

        <RevealOnScroll>
        <section className="brand-cta-banner mt-16 flex flex-col items-center justify-between gap-8 p-10 sm:p-12 md:flex-row">
          <div className="text-center md:text-left">
            <h2 className="mb-4 text-3xl font-black tracking-tight text-brand-bg sm:text-4xl">
              Stay in the loop!
            </h2>
            <p className="max-w-md font-sans font-normal text-brand-bg/80">
              Join the Feempipo community for behind-the-scenes updates and
              first access to new releases.
            </p>
          </div>
          <a
            href="https://www.youtube.com/@feempipo/community"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-xl bg-brand-bg px-8 py-4 font-semibold tracking-tight text-brand-gold transition-transform hover:scale-105 active:scale-95"
          >
            Join Community
          </a>
        </section>
        </RevealOnScroll>
      </main>
      <SiteFooter />
    </div>
  );
}
