import { timed, error } from "@/http";
import { browse } from "@/db";
export async function GET(r: Request) {
  return timed(r, async () => {
    try {
      return Response.json(await browse(new URL(r.url).searchParams));
    } catch (e) {
      if (e instanceof RangeError) return error("Invalid filters", 400);
      throw e;
    }
  });
}
