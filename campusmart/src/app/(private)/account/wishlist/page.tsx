import Link from "next/link";
import { buy } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("buyer", "/account/wishlist");

  const rows =
    await db`select p.id,p.title, c.id available from products p left join catalogue c on c.id=p.id join wishlist_items w on w.product_id=p.id where user_id=${u.id}`;
  return (
    <>
      <h1>Wishlist</h1>
      {!rows.length && (
        <div className="empty-state">
          Your wishlist is empty. Save a listing to find it here.
        </div>
      )}
      {rows.map((p) => (
        <form
          className="row"
          key={p.id}
          action={buy.bind(null, p.id, "remove")}
        >
          {p.available ? (
            <Link href={"/products/" + p.id}>{p.title}</Link>
          ) : (
            <span>{p.title} (unavailable)</span>
          )}
          <button>Remove</button>
        </form>
      ))}
    </>
  );
}
