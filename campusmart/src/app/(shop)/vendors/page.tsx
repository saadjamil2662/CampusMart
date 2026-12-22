import { tags } from "@/store";
import { db } from "@/db";
import Link from "next/link";
export default async function Page() {
  "use cache";
  tags();
  return (
    <>
      <h1>Student shops</h1>
      <div className="grid">
        {(
          await db`select * from vendors where status='approved' order by name`
        ).map((v) => (
          <Link className="panel" key={v.id} href={"/vendors/" + v.slug}>
            <strong>{v.name} ↗</strong>
            <p>{v.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
