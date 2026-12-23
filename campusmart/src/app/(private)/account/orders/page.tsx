import Link from "next/link";
import { money } from "@/check";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("buyer", "/account/orders");

  const rows =
    await db`select o.*,p.title from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id where o.buyer_id=${u.id} order by o.id desc`;
  return (
    <>
      <h1>Orders</h1>
      {!rows.length && (
        <div className="empty-state">
          No orders yet. Reserve an item to see it here.
        </div>
      )}
      {rows.map((o) => (
        <Link
          className="order-line"
          href={"/account/orders/" + o.id}
          key={o.id}
        >
          <div>
            <small>Order #{o.id}</small>
            <strong>{o.title}</strong>
          </div>
          <span className="state" data-state={o.status}>
            {o.status}
          </span>
          <b>{money(o.total_cents)}</b>
        </Link>
      ))}
    </>
  );
}
