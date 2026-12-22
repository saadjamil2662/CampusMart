import Link from "next/link";
import { money } from "@/check";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("buyer", "/account/orders");

  return (
    <>
      <h1>Orders</h1>
      {(
        await db`select * from orders where buyer_id=${u.id} order by id desc`
      ).map((o) => (
        <p className="panel" key={o.id}>
          <Link href={"/account/orders/" + o.id}>
            Order #{o.id} · {o.status} · {money(o.total_cents)} →
          </Link>
        </p>
      ))}
    </>
  );
}
