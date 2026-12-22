import { auth } from "@/actions";
import Link from "next/link";
import {Suspense} from 'react'
export default function Page(props:{ searchParams: Promise<{ next?: string }> }){
 return <Suspense fallback={<div className="skeleton"/>}><Credentials {...props}/></Suspense>
}
async function Credentials({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = (await searchParams).next || "";
  return (
    <>
      <h1>Join campus</h1>
      <form action={auth.bind(null, true)}>
        <input type="hidden" name="next" value={next} />
        <label>
          Name
          <input required name="name" maxLength={70} />
        </label>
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
        <button>Register</button>
      </form>
      <Link href={"/login?next=" + encodeURIComponent(next)}>Sign in</Link>
    </>
  );
}
