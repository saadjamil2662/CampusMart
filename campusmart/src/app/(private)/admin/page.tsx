import { Banner, Stats } from "@/app/_components/desk";
import { db } from "@/db";
import { requireUser } from "@/session";
import Link from "next/link";
export default async function Page() {
  await requireUser("admin", "/admin");
  const [s] =
    await db`select (select count(*) from vendors where status='pending') pending,(select count(*) from vendors where status='approved') shops,(select count(*) from users) members,(select count(*) from catalogue) listings,(select count(*) from orders) orders`;
  const pending =
    await db`select id,name,description from vendors where status='pending' order by id limit 4`;
  return (
    <>
      <Banner
        title="Platform overview"
        art="goods5"
        href="/admin/vendors"
        label="Review vendors"
        detail={
          s.members +
          " members across campus. " +
          s.pending +
          (Number(s.pending) === 1
            ? " vendor application awaiting review."
            : " vendor applications awaiting review.")
        }
      />
      <Stats
        values={[
          ["Active shops", s.shops, "/admin/vendors"],
          ["Listings", s.listings, "/admin/reports"],
          ["Orders", s.orders, ""],
        ]}
      />
      <div className="desk-heading" id="activity">
        <h2>Shop applications</h2>
        <Link href="/admin/vendors">All vendors →</Link>
      </div>
      {pending.map((v) => (
        <Link
          key={v.id}
          className="order-line"
          href={"/admin/vendors#shop-" + v.id}
        >
          <div>
            <strong>{v.name}</strong>
            <small>{v.description}</small>
          </div>
          <span className="state">Review →</span>
        </Link>
      ))}
      {!pending.length && (
        <div className="empty-state">No applications waiting for review.</div>
      )}
    </>
  );
}
