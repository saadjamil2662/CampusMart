import { manage } from "@/actions";
import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  await requireUser("admin", "/admin/vendors");
  const shops =
    await db`select v.*,u.email,u.name applicant from vendors v join users u on u.id=v.owner_id order by (v.status='pending') desc,v.id desc`;
  return (
    <>
      <h1>Vendors</h1>
      <p>Review new shops before they appear in the marketplace.</p>
      {shops.map((v) => (
        <form
          id={"shop-" + v.id}
          className="panel vendor-review"
          key={v.id}
          action={manage.bind(null, "vendor", v.id)}
        >
          <div>
            <span className="state" data-state={v.status}>
              {v.status}
            </span>
            <h3>{v.name}</h3>
            <small>
              {v.applicant} · {v.email}
            </small>
            <p>{v.description}</p>
          </div>
          <div>
            {v.status !== "approved" && (
              <button name="status" value="approved">
                Approve
              </button>
            )}
            {v.status !== "suspended" && (
              <button name="status" value="suspended">
                {v.status === "pending" ? "Decline" : "Suspend"}
              </button>
            )}
          </div>
        </form>
      ))}
    </>
  );
}
