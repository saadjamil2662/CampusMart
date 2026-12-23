import { auth } from "@/actions";
import Link from "next/link";
import { Suspense } from "react";
export default function Page(props: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<div className="skeleton" />}>
      <Credentials {...props} />
    </Suspense>
  );
}
async function Credentials({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = (await searchParams).next || "";
  return (
    <>
      <h1>Sign in</h1>
      <form action={auth.bind(null, false)}>
        <input type="hidden" name="next" value={next} />
        <label>
          Email
          <input type="email" name="email" required />
        </label>
        <label>
          Password
          <input
            type="password"
            minLength={8}
            maxLength={64}
            required
            name="password"
          />
        </label>
        <button>Sign in</button>
      </form>
      <Link href={"/register?next=" + encodeURIComponent(next)}>
        Create account
      </Link>
      <Link className="sell-link" href="/register?role=vendor">
        Open a vendor account
      </Link>
    </>
  );
}
