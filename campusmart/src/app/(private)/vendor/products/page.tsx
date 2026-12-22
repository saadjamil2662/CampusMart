import Link from "next/link";
import { edit } from "@/actions";
import { money } from "@/check";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("vendor", "/vendor/products");

  return (
    <>
      <h1>Inventory</h1>
      {(
        await db`select * from products where vendor_id=${u.vendor} and status!='removed' order by id desc`
      ).map((p) => (
        <form key={p.id} className="panel row" action={edit.bind(null, p.id)}>
          <Link href={"/vendor/products/" + p.id + "/edit"}>
            {p.title} · {money(p.price_cents)} · {p.status} · Edit
          </Link>
          <button name="delete" value="yes">
            Delete
          </button>
        </form>
      ))}
    </>
  );
}
