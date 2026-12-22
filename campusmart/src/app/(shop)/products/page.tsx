import { Grid, search, categories } from "@/store";
import Link from "next/link";
import { Suspense } from "react";
export const metadata = { title: "Browse listings" };
type Params = Promise<Record<string, string>>;
async function Results({ params }: { params: Params }) {
  const p = await params;
  const query = new URLSearchParams(p);
  const data = await search(query.toString()).catch(() => null);
  if (!data)
    return (
      <Link href="/products">
        Invalid filters or unavailable results. Reset filters
      </Link>
    );
  if (data.cursor) query.set("page", data.cursor);
  return (
    <>
      <form className="row filters" key={query.toString()} action="/products">
        <input
          aria-label="Keywords"
          name="q"
          defaultValue={p.q}
          placeholder="Keywords"
        />
        <select aria-label="Category" name="category" defaultValue={p.category}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {["min", "max"].map((x) => (
          <input
            key={x}
            type="number"
            step=".01"
            min="0"
            aria-label={x}
            name={x}
            placeholder={x + " $"}
            defaultValue={p[x]}
          />
        ))}
        <select aria-label="Sort" name="sort" defaultValue={p.sort}>
          <option value="new">Newest</option>
          <option value="low">Price ↑</option>
          <option value="high">Price ↓</option>
        </select>
        <button>Apply</button>
      </form>
      {!data.items.length && <p>No listings match your filters.</p>}
      <Grid items={data.items} />
      {data.cursor && (
        <Link className="btn" href={"/products?" + query}>
          Next page →
        </Link>
      )}
    </>
  );
}
export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <>
      <h1>Browse listings</h1>
      <Suspense fallback={<Initial />}>
        <Results params={searchParams} />
      </Suspense>
    </>
  );
}
async function Initial() {
  return <Grid items={(await search("")).items} />;
}
