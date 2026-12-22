export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/admin", "/vendor/"],
    },
    sitemap: process.env.SITE_URL + "/sitemap.xml",
  };
}
