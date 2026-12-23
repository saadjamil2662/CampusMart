"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Heart,
  PlusCircle,
  Store,
  ShieldCheck,
  ClipboardList,
  UserRound,
} from "lucide-react";
const menus = {
  buyer: [
    ["/account", "Profile", UserRound],
    ["/account/orders", "Orders", Package],
    ["/account/wishlist", "Wishlist", Heart],
  ],
  vendor: [
    ["/vendor/dashboard", "Dashboard", LayoutDashboard],
    ["/vendor/products", "Products", Package],
    ["/vendor/products/new", "New listing", PlusCircle],
    ["/vendor/orders", "Incoming orders", ClipboardList],
  ],
  admin: [
    ["/admin", "Overview", LayoutDashboard],
    ["/admin/vendors", "Vendors", Store],
    ["/admin/reports", "Moderation", ShieldCheck],
  ],
} as const;
export default function DeskNav({
  role,
  restricted,
}: {
  role: keyof typeof menus;
  restricted: boolean;
}) {
  const path = usePathname();
  const links = menus[role];
  const active = links
    .filter(([href]) => path === href || path.startsWith(href + "/"))
    .at(-1)?.[0];
  return (
    <div className="desk-links">
      {links.map(([href, label, Icon], i) =>
        restricted && i ? null : (
          <Link
            key={href}
            href={href}
            aria-current={active === href ? "page" : undefined}
          >
            <Icon size={18} />
            {label}
          </Link>
        ),
      )}
    </div>
  );
}
