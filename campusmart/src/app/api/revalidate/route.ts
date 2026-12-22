import { timed, error } from "@/http";
import { revalidateTag } from "next/cache";
export async function POST(r: Request) {
  return timed(r, async () => {
    const secret = r.headers.get("x-secret");
    if (!secret) return error("Authentication required", 401);
    if (secret !== process.env.REVALIDATE_SECRET)
      return error("Forbidden", 403);
    const tag = (await r.json().catch(() => null))?.tag;
    if (typeof tag !== "string" || !/^(products|product:\d{1,9})$/.test(tag))
      return error("Invalid tag", 400);
    revalidateTag(tag, { expire: 0 });
    return Response.json({ ok: true });
  });
}
