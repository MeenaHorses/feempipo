/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    /**
     * Only the qualities in use: 75 (default) and 80 (About hero). A `quality`
     * not listed here returns 400. YouTube thumbnails use `unoptimized`.
     */
    qualities: [75, 80],
    /** WebP only: one cache entry per image/size instead of AVIF + WebP. */
    formats: ["image/webp"],
    /** Keep optimized local images cached for 31 days (default is 4 hours). */
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
    ],
  },
  async headers() {
    const longCache = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/videos/:path*", headers: longCache },
      { source: "/logo192.png", headers: longCache },
      { source: "/logo512.png", headers: longCache },
      { source: "/favicon.ico", headers: longCache },
      {
        source: "/og-image.jpg",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
