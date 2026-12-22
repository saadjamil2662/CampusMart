import { manage } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireUser("admin", "/admin/reports");
  const q = String((await searchParams).q || "").slice(0, 100);
  return (
    <>
      <h1>Moderation</h1>
      <h2>Reviews</h2>
      {(await db`select * from reviews order by id desc`).map((r) => (
        <form key={r.id} action={manage.bind(null, "review", r.id)}>
          #{r.product_id} · {r.body}
          <button>Remove review</button>
        </form>
      ))}
      <h2>Listings</h2>
      <form>
        <input
          name="q"
          aria-label="Search listings"
          placeholder="Title or ID"
        />
        <button>Find</button>
      </form>
      {(
        await db`select id,title from products where status!='removed' and (title ilike ${"%" + q + "%"} or id::text=${q}) order by id desc limit 50`
      ).map((p) => (
        <form key={p.id} action={manage.bind(null, "product", p.id)}>
          #{p.id} · {p.title}
          <button>Remove listing</button>
        </form>
      ))}
    </>
  );
}
