import { manage } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("vendor", "/vendor/orders");

  const rows =
    await db`select o.*,p.title,i.quantity,b.email from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id join users b on b.id=o.buyer_id where p.vendor_id=${u.vendor} order by o.id desc`;
  return (
    <>
      <h1>Incoming orders</h1>
      {!rows.length && (
        <div className="empty-state">
          No orders yet. New reservations will appear here.
        </div>
      )}
      {rows.map((o) => (
        <form
          className="panel"
          key={o.id}
          action={manage.bind(null, "order", o.id)}
        >
          <div>
            <strong>
              #{o.id} · {o.quantity} × {o.title}
            </strong>
            <small>{o.email}</small>
          </div>
          <span className="state" data-state={o.status}>
            {o.status}
          </span>
          {(o.status === "reserved"
            ? ["confirmed", "cancelled"]
            : o.status === "confirmed"
              ? ["completed"]
              : []
          ).map((s) => (
            <button key={s} name="status" value={s}>
              Mark {s}
            </button>
          ))}
        </form>
      ))}
    </>
  );
}
