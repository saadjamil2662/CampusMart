import { db } from "@/db";
import { requireUser } from "@/session";
export default async function Page() {
  await requireUser("admin", "/admin");

  const [s] =
    await db`select (select count(*) from users) members,(select count(*) from catalogue) listings,(select count(*) from orders) orders`;
  return (
    <>
      <h1>Platform overview</h1>
      {Object.entries(s).map(([k, v]) => (
        <h2 key={k}>
          {String(v)} {k}
        </h2>
      ))}
    </>
  );
}
