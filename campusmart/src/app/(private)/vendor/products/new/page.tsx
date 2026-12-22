import { edit } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  await requireUser("vendor", "/vendor/products/new");
  const id = 0;
  return (
    <>
      <h1>New listing</h1>
      <form action={edit.bind(null, id)}>
        <input type="hidden" name="original" value={0} />
        <label>
          Title
          <input required name="title" minLength={2} maxLength={100} />
        </label>
        <label>
          Description
          <textarea required name="description" minLength={4} />
        </label>
        <label>
          Category
          <select name="category">
            {(await db`select * from categories`).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price ($)
          <input required name="price" type="number" min=".01" step=".01" />
        </label>
        <label>
          Stock
          <input required type="number" name="stock" min="0" />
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
