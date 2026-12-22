import { db } from "@/db";
import { tags } from "@/store";
export default async function sitemap() {
  "use cache";
  tags();
  return [
    "/",
    "/help",
    "/products",
    "/vendors",
    ...(
      await db`select '/products/'||id path from catalogue union all select '/vendors/'||slug from vendors where status='approved' union all select '/categories/'||path from categories`
    ).map((x) => x.path),
  ].map((path) => ({ url: process.env.SITE_URL + path }));
}
