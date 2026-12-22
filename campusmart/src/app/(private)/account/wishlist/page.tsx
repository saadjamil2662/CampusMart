import Link from "next/link";
import { buy } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("buyer", "/account/wishlist");

  return (
    <>
      <h1>Wishlist</h1>
      {(
        await db`select p.id,p.title from products p join wishlist_items w on w.product_id=p.id where user_id=${u.id}`
      ).map((p) => (
        <form
          className="row"
          key={p.id}
          action={buy.bind(null, p.id, "remove")}
        >
          <Link href={"/products/" + p.id}>{p.title}</Link>
          <button>Remove</button>
        </form>
      ))}
    </>
  );
}
