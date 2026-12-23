import Link from "next/link";
import { edit } from "@/actions";
import { money } from "@/check";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("vendor", "/vendor/products");

  const rows =
    await db`select * from products where vendor_id=${u.vendor} and status!='removed' order by id desc`;
  return (
    <>
      <h1>Inventory</h1>
      {!rows.length && (
        <div className="empty-state">
          Your inventory is empty. Create your first listing.
        </div>
      )}
      {rows.map((p) => (
        <form key={p.id} className="panel row" action={edit.bind(null, p.id)}>
          <Link href={"/vendor/products/" + p.id + "/edit"}>
            <strong>{p.title}</strong>
            <small>
              {money(p.price_cents)} · {p.stock} in stock · Edit
            </small>
          </Link>
          <span className="state" data-state={p.status}>
            {p.status}
          </span>
          <button name="delete" value="yes">
            Delete
          </button>
        </form>
      ))}
    </>
  );
}
