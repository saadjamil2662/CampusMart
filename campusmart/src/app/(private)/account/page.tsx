import Link from "next/link";
import { requireUser } from "@/session";
export default async function Page() {
  const u = await requireUser("buyer", "/account");

  return (
    <>
      <h1>My account</h1>
      <p>{u.email}</p>
      <Link href="/products">Shop now →</Link>
    </>
  );
}
