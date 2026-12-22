import analyze from "@next/bundle-analyzer";
export default analyze({
  enabled: process.env.ANALYZE === "1",
  openAnalyzer: false,
})({
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { cpus: 2, serverActions: { bodySizeLimit: "12mb" } },
  async redirects() {
    return [
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      {
        source: "/old-help/:path*",
        destination: "/help/:path*",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
});
