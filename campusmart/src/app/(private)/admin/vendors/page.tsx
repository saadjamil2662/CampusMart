import { manage } from "@/actions";

import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  await requireUser("admin", "/admin/vendors");

  return (
    <>
      <h1>Vendors</h1>
      {(await db`select * from vendors order by status desc,id`).map((v) => (
        <form
          className="panel"
          key={v.id}
          action={manage.bind(null, "vendor", v.id)}
        >
          {v.name} · {v.status}
          <button
            name="status"
            value={v.status === "approved" ? "suspended" : "approved"}
          >
            {v.status === "approved" ? "Suspend" : "Approve"}
          </button>
        </form>
      ))}
    </>
  );
}
