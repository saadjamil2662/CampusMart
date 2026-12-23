import Link from "next/link";
import { Banner, Stats } from "@/app/_components/desk";
import { db } from "@/db";
import { requireUser } from "@/session";
import { money } from "@/check";
export default async function Page() {
  const u = await requireUser("buyer");
  const [stats] =
    await db`select count(*) orders,count(*) filter(where status in ('reserved','confirmed')) active,(select count(*) from wishlist_items where user_id=${u.id}) saved from orders where buyer_id=${u.id}`;
  const recent =
    await db`select o.*,p.title from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id where o.buyer_id=${u.id} order by o.id desc limit 3`;
  return (
    <>
      <Banner
        title={"Hi, " + u.name + "!"}
        detail={u.email}
        href="/products"
        label="Shop now"
        art="orbit"
      />
      <Stats
        values={[
          ["Orders", stats.orders, "/account/orders"],
          ["Active pickups", stats.active, "/account/orders"],
          ["Wishlist", stats.saved, "/account/wishlist"],
        ]}
      />
      <div className="desk-heading">
        <h2>Recent orders</h2>
        <Link href="/account/orders">View all →</Link>
      </div>
      {recent.length ? (
        recent.map((o) => (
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
        ))
      ) : (
        <div className="empty-state">
          <h3>No orders yet</h3>
          <p>Reserve an item to see its pickup status here.</p>
          <Link href="/products">Explore listings →</Link>
        </div>
      )}
    </>
  );
}
