"use client";
import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Headphones,
  Palette,
  Backpack,
  LayoutGrid,
  ArrowRight,
} from "lucide-react";
export default function Departments({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, set] = useState("");
  const options = [
    ["", "All", LayoutGrid],
    ["books", "Books", BookOpen],
    ["tech", "Tech", Headphones],
    ["art", "Art supplies", Palette],
    ["gear", "Campus gear", Backpack],
  ] as const;
  return (
    <div data-filter={active}>
      <div
        className="departments"
        role="group"
        aria-label="Filter featured products"
      >
        {options.map(([path, title, Icon]) => (
          <button
            type="button"
            key={title}
            aria-pressed={active === path}
            onClick={() => set(path)}
          >
            <Icon size={17} />
            <span className="longLabel">{title}</span>
            <span className="shortLabel">
              {title.split(" ").at(-1) === "gear"
                ? "Gear"
                : title.split(" ")[0]}
            </span>
          </button>
        ))}
      </div>
      {children}
      {active && (
        <Link className="more" href={"/categories/" + active}>
          See all {options.find((x) => x[0] === active)?.[1].toLowerCase()}{" "}
          <ArrowRight size={18} />
        </Link>
      )}
    </div>
  );
}
