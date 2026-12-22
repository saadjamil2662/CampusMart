import Link from "next/link";
import { Suspense } from "react";
import { Nav, Search, AccountLink } from "../_components/live";
import { Heart } from "lucide-react";
export default function Shop({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>
        <Link className="brand" href="/">
          Campus<span>Mart</span>
        </Link>
        <Suspense>
          <Nav />
        </Suspense>
        <Suspense fallback={<div className="search" />}>
          <Search />
        </Suspense>
        <div className="access">
          <Link href="/account/wishlist" aria-label="Wishlist" title="Wishlist">
            <Heart size={21} />
          </Link>
          <AccountLink />
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <Link href="/" className="brand">
          Campus<span>Mart</span>
        </Link>
        <Link href="/account">My account</Link>
        <Link href="/help">Help centre</Link>
        <Link href="/register">Create account ↗</Link>
      </footer>
    </>
  );
}
