import { manage } from "@/actions";
import { money } from "@/check";
import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("vendor", "/vendor/dashboard");

  const [stats] =
    await db`select count(*) count,coalesce(sum(o.total_cents),0) sales from orders o join order_items i on i.order_id=o.id join products p on p.id=i.product_id where vendor_id=${u.vendor} and o.status='completed'`;
  return (
    <>
      <h1>{u.shop}</h1>
      <h2>
        {stats.count} completed · {money(Number(stats.sales))}
      </h2>
      <form action={manage.bind(null, "profile", u.vendor)}>
        <label>
          Shop name
          <input required name="name" defaultValue={u.shop} />
        </label>
        <label>
          About
          <textarea name="description" defaultValue={u.description} />
        </label>
        <button>Update shop</button>
      </form>
    </>
  );
}
