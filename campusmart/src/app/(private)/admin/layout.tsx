import Link from "next/link";
import { logout } from "@/actions";
import { Suspense } from "react";
import { requireUser } from "@/session";
async function Sidebar() {
  const u = await requireUser("admin");
  return (
    <aside>
      <strong>{u.name}</strong>
      <Link href="/admin">Overview</Link>
      <Link href="/admin/vendors">Vendors</Link>
      <Link href="/admin/reports">Moderation</Link>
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
