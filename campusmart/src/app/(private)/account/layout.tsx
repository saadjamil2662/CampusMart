import Link from "next/link";
import { logout } from "@/actions";
import { Suspense } from "react";
import { requireUser } from "@/session";
async function Sidebar() {
  const u = await requireUser("buyer");
  return (
    <aside>
      <strong>{u.name}</strong>
      <Link href="/account">Profile</Link>
      <Link href="/account/orders">Orders</Link>
      <Link href="/account/wishlist">Wishlist</Link>
      <form action={logout}>
        <button>Sign out</button>
      </form>
    </aside>
  );
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <Link href="/" className="brand">
        Campus<span>Mart</span>
      </Link>
      <div className="desk">
        <Suspense fallback={<div className="skeleton" />}>
          <Sidebar />
        </Suspense>
        <section>{children}</section>
      </div>
    </main>
  );
}
