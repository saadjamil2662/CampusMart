import { timed } from "@/http";
import { ping } from "@/db";
export async function GET(r: Request) {
  return timed(r, async () => {
    await ping();
    return Response.json({ ok: true });
  });
}
