import postgres from "postgres";
import { reserve } from "./src/reserve.ts";
const db = postgres(process.env.DATABASE_URL, { max: 2 });
const [p] =
  await db`insert into products(title,description,stock,status,category_id,vendor_id,price_cents) values('Concurrency fixture','Temporary test',1,'published',1,1,100) returning id`;
try {
  const results = await Promise.all(
    [52, 53].map((b) => reserve(db, b, p.id, 1)),
  );
  const [row] =
    await db`select stock,(select count(*)::int from order_items where product_id=${p.id}) orders from products where id=${p.id}`;
  console.log({ results, ...row });
  if (
    results.filter(Boolean).length !== 1 ||
    row.stock !== 0 ||
    row.orders !== 1
  )
    throw Error("Race failed");
} finally {
  await db.begin(async (s) => {
    const removed =
      await s`delete from order_items where product_id=${p.id} returning order_id`;
    for (const o of removed) await s`delete from orders where id=${o.order_id}`;
    await s`delete from products where id=${p.id}`;
  });
  await db.end();
}
