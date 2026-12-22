import { notFound } from "next/navigation";
import { edit } from "@/actions";
import { key } from "@/check";
import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const u = await requireUser("vendor", "/vendor/products/[id]/edit");
  const parsed = key.safeParse((await params).id);
  if (!parsed.success) notFound();
  const id = parsed.data;
  const [p] =
    await db`select * from products where id=${id} and vendor_id=${u.vendor} and status!='removed'`;
  if (!p) notFound();
  return (
    <>
      <h1>{id ? "Edit" : "New"} listing</h1>
      <form action={edit.bind(null, id)}>
        <input type="hidden" name="original" value={p?.stock || 0} />
        <label>
          Title
          <input
            required
            name="title"
            minLength={2}
            maxLength={100}
            defaultValue={p?.title}
          />
        </label>
        <label>
          Description
          <textarea
            required
            name="description"
            minLength={4}
            defaultValue={p?.description}
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={p?.category_id}>
            {(await db`select * from categories`).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price ($)
          <input
            required
            name="price"
            type="number"
            min=".01"
            step=".01"
            defaultValue={p ? p.price_cents / 100 : ""}
          />
        </label>
        <label>
          Stock
          <input
            required
            type="number"
            name="stock"
            min="0"
            defaultValue={p?.stock}
          />
        </label>
        <label>
          Replace photos (up to 5, 2 MB each)
          <input
            type="file"
            name="photos"
            multiple
            accept="image/png,image/jpeg,image/webp"
          />
        </label>
        <button name="status" value="draft">
          Save draft
        </button>
        <button name="status" value="published">
          Publish now
        </button>
      </form>
    </>
  );
}
