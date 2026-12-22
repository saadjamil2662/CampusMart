import Link from "next/link";
import { Suspense } from "react";
import { Nav, Search } from "../_components/live";
export default function Shop({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>
        <Link className="brand" href="/">
          Campus<span>Mart</span>
        </Link>
        <Suspense fallback={<div className="search" />}>
          <Search />
        </Suspense>
        <Suspense>
          <Nav />
        </Suspense>
      </header>
      <main>{children}</main>
      <footer>
        CampusMart · Student marketplace{" "}
        <Link href="/register">Create account ↗</Link>
      </footer>
    </>
  );
}
