import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
const g = globalThis as typeof globalThis & {
  pool?: ReturnType<typeof postgres>;
};
export const db = (g.pool ??= postgres(process.env.DATABASE_URL!, {
  max: 4,
  idle_timeout: 10,
  prepare: false,
}));
// pool is shared by all data access in this process
export const orm = drizzle(db);
export async function ping() {
  await orm.execute(sql`select 1`);
}
export const publicFields = sql`id,title,price_cents,shop,category,image,slug,path`;
export async function browse(params: URLSearchParams) {
  const q = params.get("q") || "",
    category = params.get("category") || "",
    sort = params.get("sort") || "new",
    cursor = params.get("cursor") || params.get("page") || "";
  const min = params.get("min") || "0",
    max = params.get("max") || "1000000";
  if (
    q.length > 100 ||
    !/^[a-z/-]{0,90}$/.test(category) ||
    ![min, max].every((x) => /^\d{1,7}(\.\d{1,2})?$/.test(x)) ||
    Number(min) > Number(max) ||
    !["new", "low", "high"].includes(sort) ||
    (cursor && !/^\d{1,9}-\d{1,9}$/.test(cursor))
  )
    throw new RangeError();
  const [price, id] = cursor.split("-").map(Number);
  const field = sort === "new" ? sql`(id,id)` : sql`(price_cents,id)`;
  const direction = sort === "low" ? sql`asc` : sql`desc`;
  const seek = cursor
    ? sql`and ${field} ${sort === "low" ? sql`>` : sql`<`} (${sort === "new" ? id : price},${id})`
    : sql``;
  const start = Date.now();
  const rows = await orm.execute<Item>(
    sql`select ${publicFields} from catalogue where title ilike ${"%" + q + "%"} and (path=${category} or path like ${category ? category + "/%" : "%"}) and price_cents between ${Math.round(+min * 100)} and ${Math.round(+max * 100)} ${seek} order by ${sort === "new" ? sql`id` : sql`price_cents`} ${direction},id ${direction} limit 13`,
  );
  if (Date.now() - start > 100)
    console.warn(
      JSON.stringify({
        event: "slow-query",
        query: "catalogue",
        durationMs: Date.now() - start,
      }),
    );
  return {
    items: rows.slice(0, 12),
    cursor: rows.length > 12 ? rows[11].price_cents + "-" + rows[11].id : null,
  };
}
export type Item = {
  id: number;
  title: string;
  price_cents: number;
  shop: string;
  category: string;
  image: string | null;
  slug: string;
  path: string;
};
