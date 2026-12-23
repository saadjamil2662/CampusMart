import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, LogOut } from "lucide-react";
import { logout } from "@/actions";
import { requireUser, vendorProfile } from "@/session";
import DeskNav from "./desk-nav";
type Role = "buyer" | "vendor" | "admin";
async function Sidebar({ role }: { role: Role }) {
  const u =
    role === "vendor"
      ? await vendorProfile()
      : await requireUser(role, role === "admin" ? "/admin" : "/account");
  return (
    <aside>
      <div className="identity">
        <b>{u.name.slice(0, 1).toUpperCase()}</b>
        <div>
          <strong>{u.name}</strong>
          <small>{role}</small>
        </div>
      </div>
      <DeskNav
        role={role}
        restricted={role === "vendor" && u.status !== "approved"}
      />
      <form action={logout}>
        <button>
          <LogOut size={17} />
          Sign out
        </button>
      </form>
    </aside>
  );
}
export function Desk({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  return (
    <div className="workspace">
      <main>
        <div className="desk-top">
          <Link className="brand" href="/">
            Campus<span>Mart</span>
          </Link>
          <Link href="/products">
            <ArrowLeft size={17} />
            Marketplace
          </Link>
        </div>
        <div className="desk">
          <Suspense fallback={<div className="skeleton" />}>
            <Sidebar role={role} />
          </Suspense>
          <section>{children}</section>
        </div>
      </main>
    </div>
  );
}
export function Banner({
  title,
  detail,
  art,
  href,
  label,
}: {
  title: string;
  detail: string;
  art: string;
  href: string;
  label: string;
}) {
  return (
    <div className="desk-banner">
      <div>
        <h1>{title}</h1>
        <p>{detail}</p>
        <Link href={href}>
          {label}
          <ArrowUpRight size={18} />
        </Link>
      </div>
      <Image
        src={"/" + art + ".webp"}
        width={400}
        height={300}
        alt=""
        unoptimized
      />
    </div>
  );
}
export function Stats({
  values,
}: {
  values: [string, string | number, string][];
}) {
  return (
    <div className="desk-stats">
      {values.map(([label, value, href]) =>
        href ? (
          <Link href={href} key={label}>
            <span>
              {label}
              <ArrowUpRight size={17} />
            </span>
            <strong>{value}</strong>
          </Link>
        ) : (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ),
      )}
    </div>
  );
}
