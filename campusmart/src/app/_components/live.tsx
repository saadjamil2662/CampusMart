"use client";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useRef } from "react";
import type { Item } from "@/db";
export function Nav() {
  const path = usePathname();
  return (
    <nav>
      {Object.entries({
        "/products": "Browse",
        "/vendors": "Shops",
        "/help": "Help",
        "/account": "Account",
        "/login": "Sign in",
      }).map(([url, label]) => (
        <Link
          key={url}
          aria-current={path.startsWith(url) ? "page" : undefined}
          href={url}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
export function Search() {
  const params = useSearchParams(),
    router = useRouter(),
    path = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [items, set] = useState<Item[]>([]);
  function go(q: string) {
    const s = new URLSearchParams(
      path === "/products" ? params.toString() : "",
    );
    s.set("q", q);
    s.delete("page");
    router.replace("/products?" + s, { scroll: false });
  }
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        go(String(new FormData(e.currentTarget).get("q")));
        set([]);
      }}
    >
      <input
        name="q"
        aria-label="Search marketplace"
        placeholder="Search campus…"
        defaultValue={params.get("q") || ""}
        maxLength={100}
        onBlur={() => setTimeout(() => set([]), 250)}
        onChange={(e) => {
          if (timer.current) clearTimeout(timer.current);
          const q = e.target.value;
          timer.current = setTimeout(async () => {
            go(q);
            if (!q) return set([]);
            const r = await fetch("/api/products?q=" + encodeURIComponent(q));
            if (r.ok) set((await r.json()).items.slice(0, 4));
          }, 400);
        }}
      />
      {!!items.length && (
        <aside>
          {items.map((p) => (
            <Link key={p.id} href={"/products/" + p.id} onClick={() => set([])}>
              {p.title}
            </Link>
          ))}
        </aside>
      )}
    </form>
  );
}
