import Link from "next/link";
import { notFound } from "next/navigation";
import { money } from "@/check";
import { key } from "@/check";
import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const u = await requireUser("buyer", "/account/orders/[orderId]");
  const parsed = key.safeParse((await params).orderId);
  if (!parsed.success) notFound();
  const id = parsed.data;
  const [o] =
    await db`select o.*,p.title,p.id product,i.quantity,v.name from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id join vendors v on v.id=p.vendor_id where buyer_id=${u.id} and o.id=${id}`;
  if (!o) notFound();
  return (
    <>
      <h1>Order #{o.id}</h1>
      <div className="profile-box">
        <h2 className="state" data-state={o.status}>
          {o.status}
        </h2>
        <br />
        <Link href={"/products/" + o.product}>
          {o.quantity} × {o.title}
        </Link>
        <p>
          {o.name} · {money(o.total_cents)}
        </p>
        <Link href="/account/orders">← All orders</Link>
      </div>
    </>
  );
}
