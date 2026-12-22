import Link from "next/link";
import { logout } from "@/actions";
import { Suspense } from "react";
import { requireUser } from "@/session";
async function Sidebar() {
  const u = await requireUser("vendor");
  return (
    <aside>
      <strong>{u.name}</strong>
      <Link href="/vendor/dashboard">Dashboard</Link>
      <Link href="/vendor/products">Products</Link>
      <Link href="/vendor/products/new">New listing</Link>
      <Link href="/vendor/orders">Incoming orders</Link>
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
