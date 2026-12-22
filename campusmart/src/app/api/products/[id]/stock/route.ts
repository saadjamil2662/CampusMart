import { timed, error } from "@/http";
import { db } from "@/db";
import { key } from "@/check";
export async function GET(
  r: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return timed(r, async () => {
    const id = key.safeParse((await params).id);
    if (!id.success) return error("Invalid id", 400);
    const [row] = await db`select stock from catalogue where id=${id.data}`;
    return row
      ? Response.json(row, { headers: { "Cache-Control": "no-store" } })
      : error("Missing listing", 404);
  });
}
