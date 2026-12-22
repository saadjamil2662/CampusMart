import type { Sql } from "postgres";
export async function reserve(db: Sql, buyer: number, id: number, n: number) {
  return db.begin(async (s) => {
    const [p] =
      await s`update products set stock=stock-${n} where id=${id} and stock>=${n} and status='published' and vendor_id in(select id from vendors where status='approved') returning price_cents`;
    if (!p) return null;
    const [o] =
      await s`insert into orders(buyer_id,total_cents) values(${buyer},${p.price_cents * n}) returning id`;
    await s`insert into order_items values(${o.id},${id},${n},${p.price_cents})`;
    return Number(o.id);
  });
}
