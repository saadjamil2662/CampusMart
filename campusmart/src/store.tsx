import { cacheLife, cacheTag } from "next/cache";
import { browse, db, Item } from "@/db";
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
  return p.image || "/item" + ((p.id - 1) % 8) + ".png";
}
export function Grid({ items }: { items: Item[] }) {
  return (
    <section className="grid">
      {items.map((p, i) => (
        <Link className="card" key={p.id} href={"/products/" + p.id}>
          <Image
            src={photo(p)}
            alt={p.title}
            sizes="(max-width: 900px) 45vw, 270px"
            width={540}
            height={405}
            loading={i === 0 ? "eager" : "lazy"}
          />
          <small>
            {p.shop} · {p.category}
          </small>
          <strong>{p.title}</strong>
          <b>{money(p.price_cents)}</b>
        </Link>
      ))}
    </section>
  );
}
