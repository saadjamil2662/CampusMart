import { cacheLife, cacheTag } from "next/cache";
import { browse, db, Item } from "@/db";
import { Heart, Store } from "lucide-react";
import { buy } from "@/actions";
import Link from "next/link";
import Image from "next/image";
import { money } from "./check";
export const categories = ["books", "tech", "art", "gear"];
export function tags() {
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
  cacheTag("products");
}
export async function listing(id: number) {
  "use cache";
  tags();
  cacheTag("product:" + id);
  const [p] = await db<
    (Item & { description: string })[]
  >`select * from catalogue where id=${id}`;
  return p ? { ...p } : null;
}
export async function search(query: string) {
  "use cache";
  tags();
  return browse(new URLSearchParams(query));
}
export function photo(p: Item) {
  return p.image || "/goods" + ((p.id - 1) % 8) + ".webp";
}
export function Grid({ items }: { items: Item[] }) {
  return (
    <section className="grid">
      {items.map((p, i) => (
        <article className="tile" data-type={p.path.split("/")[0]} key={p.id}>
          <Link className="card" href={"/products/" + p.id}>
            <div
              className="visual"
              data-model={p.image ? "upload" : (p.id - 1) % 8}
            >
              <Image
                src={photo(p)}
                alt={p.title}
                sizes="(max-width: 900px) 45vw, 270px"
                width={540}
                height={405}
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
            <small>
              <Store size={14} />
              {p.shop}
            </small>
            <strong>{p.title}</strong>
            <b>{money(p.price_cents)}</b>
          </Link>
          <form action={buy.bind(null, p.id, "save")}>
            <button
              title="Save to wishlist"
              aria-label={"Save " + p.title + " to wishlist"}
            >
              <Heart size={17} />
            </button>
          </form>
        </article>
      ))}
    </section>
  );
}
