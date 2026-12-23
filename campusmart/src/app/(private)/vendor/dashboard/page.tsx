import { manage } from "@/actions";
import { Banner, Stats } from "@/app/_components/desk";
import { money } from "@/check";
import { db } from "@/db";
import { vendorProfile } from "@/session";
import Link from "next/link";
export default async function Page() {
  const u = await vendorProfile();
  if (u.status !== "approved") {
    const waiting = u.status === "pending";
    return (
      <>
        <Banner
          title={waiting ? "Awaiting approval" : "Shop suspended"}
          art="goods3"
          href="/products"
          label="Browse marketplace"
          detail={
            waiting
              ? "An admin will review your application. Once approved, you can publish listings and accept reservations."
              : "Your listings are hidden. Contact a marketplace admin about restoring access."
          }
        />
        <div className="profile-box">
          <span className="state" data-state={u.status}>
            {u.status}
          </span>
          <h2>{u.shop}</h2>
          <p>{u.description}</p>
          <p>{u.email}</p>
          <form action="/vendor/dashboard" method="get">
            <button>Refresh status</button>
          </form>
        </div>
      </>
    );
  }
  const [stats] =
    await db`select count(*) filter(where o.status in ('reserved','confirmed')) active,coalesce(sum(o.total_cents) filter(where o.status='completed'),0) sales,(select count(*) from products where vendor_id=${u.vendor} and status='published') listings from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id where p.vendor_id=${u.vendor}`;
  return (
    <>
      <Banner
        title={u.shop}
        art="goods3"
        href="/vendor/products/new"
        label="New listing"
        detail="Manage your inventory and get orders ready for pickup."
      />
      <Stats
        values={[
          ["Published", stats.listings, "/vendor/products"],
          ["Open orders", stats.active, "/vendor/orders"],
          ["Completed sales", money(Number(stats.sales)), "/vendor/orders"],
        ]}
      />
      <div className="desk-heading">
        <h2>Shop profile</h2>
        <Link href={"/vendors/" + u.slug}>View shop ↗</Link>
      </div>
      <form
        className="profile-box"
        action={manage.bind(null, "profile", u.vendor)}
      >
        <label>
          Shop name
          <input required name="name" maxLength={80} defaultValue={u.shop} />
        </label>
        <label>
          About
          <textarea
            name="description"
            rows={3}
            maxLength={600}
            defaultValue={u.description}
          />
        </label>
        <button>Update shop</button>
      </form>
    </>
  );
}
