"use client";

import Image from "next/image";
import { useState } from "react";
import RevealOnScroll from "./RevealOnScroll";

function formatEpisodeTitle(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/(?:^|\s|[([{"'])\S/g, (char) => char.toUpperCase());
}

function TrendingEpisodeThumb({ candidates, alt }) {
  const [index, setIndex] = useState(0);
  const safe = candidates?.length ? candidates : [];
  const src = safe[Math.min(index, safe.length - 1)];

  if (!src) return null;

  return (
    <Image
      src={src}
      unoptimized
      alt={alt}
      fill
      sizes="(max-width: 480px) 100vw, (max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      className="origin-center object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
      loading="lazy"
      onError={() =>
        setIndex((i) => {
          const next = i + 1;
          return next < safe.length ? next : i;
        })
      }
    />
  );
}

export default function HomeTrendingSeriesPanel({
  episodes,
  gridClass,
  viewAllHref,
  subtitle = "The series everyone is watching this week",
  viewAllLabel = "View All",
  variant = "series",
}) {
  // "movie": one featured film. Desktop (lg+): heading and subtitle across the top,
  // then poster left and title/details right. Below lg, and for "series", the layout is unchanged.
  const movie = variant === "movie" && episodes.length === 1 ? episodes[0] : null;

  return (
    <div className="brand-panel relative min-w-0 overflow-hidden rounded-2xl p-5 sm:rounded-3xl sm:p-8 md:p-10 lg:p-14">
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand-gold/6 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-brand-gold/4 blur-3xl"
        aria-hidden
      />

      <RevealOnScroll>
        <div
          className={
            movie
              ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-14 xl:gap-x-20"
              : undefined
          }
        >
          <div
            className={`relative mb-8 flex min-w-0 flex-col gap-5 sm:mb-12 ${
              movie
                ? "lg:col-span-12 lg:mb-10"
                : "lg:mb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-8"
            }`}
          >
            <div className="min-w-0 max-w-2xl space-y-2 sm:space-y-3">
              <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl md:text-5xl lg:text-[2.75rem] lg:leading-tight">
                <span aria-hidden="true">🔥</span> Trending Now
              </h2>
              <p className="text-base leading-relaxed text-brand-muted sm:text-lg md:text-xl">
                {subtitle}
              </p>
            </div>
            {!movie && (
              <a
                className="group hidden shrink-0 items-center gap-2 rounded-xl border border-brand-gold/30 bg-brand-gold/10 px-5 py-3 text-sm font-bold text-brand-gold transition-all hover:border-brand-gold/50 hover:bg-brand-gold/15 lg:flex lg:w-fit lg:justify-start md:text-base"
                href={viewAllHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {viewAllLabel}
                <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1" aria-hidden>
                  arrow_forward
                </span>
              </a>
            )}
          </div>

          <div className={`relative ${gridClass}${movie ? " lg:col-span-7" : ""}`}>
            {episodes.map((ep) => (
              <article key={ep.videoId} className="min-w-0">
                <a
                  href={ep.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div
                    className={`relative mb-4 aspect-video w-full overflow-hidden rounded-2xl sm:mb-5 ${
                      movie
                        ? "lg:mb-0 lg:rounded-3xl lg:shadow-2xl lg:shadow-black/60 lg:ring-1 lg:ring-brand-gold/20"
                        : ""
                    }`}
                  >
                    <TrendingEpisodeThumb
                      candidates={ep.thumbnailCandidates?.length ? ep.thumbnailCandidates : [ep.thumbnail]}
                      alt={ep.title}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="flex size-[4.25rem] items-center justify-center rounded-full bg-brand-gold opacity-0 shadow-lg shadow-black/40 transition-opacity duration-300 group-hover:opacity-100 md:size-[4.75rem]">
                        <span className="material-symbols-outlined text-[2.75rem] text-charcoal-900 md:text-[3rem]" aria-hidden>
                          play_arrow
                        </span>
                      </div>
                    </div>
                  </div>
                  <h3 className={`${movie ? "lg:hidden " : "line-clamp-3 "} font-display text-base font-semibold leading-snug tracking-tight text-white transition-colors duration-300 group-hover:text-brand-gold md:text-lg`}>
                    {formatEpisodeTitle(ep.title)}
                  </h3>
                  {movie && ep.meta && (
                    <p className="mt-1 text-sm text-brand-muted lg:hidden">{ep.meta}</p>
                  )}
                </a>
              </article>
            ))}
          </div>

          {movie && (
            <div className="hidden min-w-0 lg:col-span-5 lg:flex lg:flex-col lg:justify-center">
              <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand-gold px-3.5 py-1.5 text-xs font-bold tracking-wider text-charcoal-900 uppercase shadow-lg shadow-brand-gold/20">
                <span className="material-symbols-outlined text-[1.125rem]" aria-hidden>
                  movie
                </span>
                New Release
              </span>
              <h3 className="font-display text-3xl font-black leading-tight tracking-tight text-white xl:text-4xl">
                {formatEpisodeTitle(movie.title)}
              </h3>
              {movie.meta && (
                <p className="mt-4 text-base leading-relaxed text-brand-muted">
                  {movie.meta}
                </p>
              )}
              <a
                className="group mt-8 inline-flex w-fit items-center gap-2 rounded-xl border border-brand-gold/30 bg-brand-gold/10 px-5 py-3 text-sm font-bold text-brand-gold transition-all hover:border-brand-gold/50 hover:bg-brand-gold/15 md:text-base"
                href={viewAllHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {viewAllLabel}
                <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1" aria-hidden>
                  arrow_forward
                </span>
              </a>
            </div>
          )}

          <a
            className="group mt-8 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-brand-gold/30 bg-brand-gold/10 px-5 py-3 text-sm font-bold text-brand-gold transition-all hover:border-brand-gold/50 hover:bg-brand-gold/15 lg:hidden md:text-base"
            href={viewAllHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {viewAllLabel}
            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1" aria-hidden>
              arrow_forward
            </span>
          </a>
        </div>
      </RevealOnScroll>
    </div>
  );
}
