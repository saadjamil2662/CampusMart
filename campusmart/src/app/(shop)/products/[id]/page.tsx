import Inspector from "@/app/_components/inspector";
import Loading from "../loading";
import { listing, photo } from "@/store";
import { db } from "@/db";
import { key, money } from "@/check";
import { buy } from "@/actions";
import { Stock, Heart } from "@/app/_components/stock";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() {
  return [{ id: "1" }];
}
async function get({ params }: Props) {
  const id = key.safeParse((await params).id);
  if (!id.success) notFound();
  return (await listing(id.data)) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await get(props);
  return {
    title: p.title,
    description: p.description,
    openGraph: { images: [photo(p)] },
  };
}
async function Reviews({ id }: { id: number }) {
  await connection();
  const rows =
    await db`select body,rating,id from reviews where product_id=${id} order by id desc`;
  return (
    <>
      {rows.length ? (
        rows.map((r) => (
          <p key={r.id}>
            {r.rating} ★ · {r.body}
          </p>
        ))
      ) : (
        <p>No reviews yet.</p>
      )}
    </>
  );
}
async function Gallery({ id }: { id: number }) {
  "use cache";
  const { tags } = await import("@/store");
  tags();
  return (
    await db`select url from product_images where product_id=${id} and position>0 order by position`
  ).map((r) => (
    <Image
      key={r.url}
      width={150}
      height={120}
      alt="Additional view"
      src={r.url}
    />
  ));
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Product {...props} />
    </Suspense>
  );
}
async function Product(props: Props) {
  const p = await get(props);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.title,
            description: p.description,
            image: process.env.SITE_URL + photo(p),
            offers: {
              "@type": "Offer",
              priceCurrency: "USD",
              price: p.price_cents / 100,
            },
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <div className="trail">
        <Link href="/products">Explore</Link> /{" "}
        <Link href={"/categories/" + p.path}>{p.category}</Link>
      </div>
      <section className="detail">
        <div>
          {p.image || p.id > 2000 ? (
            <Image
              className="cover"
              data-model={p.image ? "upload" : (p.id - 1) % 8}
              src={photo(p)}
              alt={p.title}
              width={600}
              height={450}
              priority
            />
          ) : (
            <Inspector model={(p.id - 1) % 8}>
              {" "}
              <Image
                className="cover"
                data-model={p.image ? "upload" : (p.id - 1) % 8}
                src={photo(p)}
                alt={p.title}
                width={600}
                height={450}
                priority
              />
            </Inspector>
          )}
          <Gallery id={p.id} />
        </div>
        <div>
          <Link href={"/vendors/" + p.slug}>{p.shop} ↗</Link>
          <h1>{p.title}</h1>
          <h2>{money(p.price_cents)}</h2>
          <p>{p.description}</p>
          <form action={buy.bind(null, p.id, "reserve")}>
            <Stock id={p.id} />
          </form>
          <form action={buy.bind(null, p.id, "save")}>
            <Heart />
          </form>
        </div>
      </section>
      <h2>Buyer reviews</h2>
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews id={p.id} />
      </Suspense>
      <form className="row" action={buy.bind(null, p.id, "review")}>
        <input
          name="rating"
          aria-label="Stars"
          type="number"
          min="1"
          max="5"
          defaultValue="5"
        />
        <input
          name="body"
          minLength={3}
          maxLength={600}
          aria-label="Review"
          required
          placeholder="How was your purchase?"
        />
        <button>Post review</button>
      </form>
    </>
  );
}
