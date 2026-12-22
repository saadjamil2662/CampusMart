"use client";
import { useState, useEffect } from "react";
export function Stock({ id }: { id: number }) {
  const [n, set] = useState<number>();
  useEffect(() => {
    async function load() {
      try {
        const r = await fetch("/api/products/" + id + "/stock", {
          cache: "no-store",
        });
        set(r.ok ? (await r.json()).stock : 0);
      } catch {
        set(undefined);
      }
    }
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [id]);
  return (
    <>
      <p aria-live="polite">
        {n === undefined ? "Checking availability…" : n + " in stock"}
      </p>
      <label>
        Quantity{" "}
        <input
          name="quantity"
          type="number"
          min="1"
          max={Math.min(10, n || 10)}
          defaultValue="1"
          required
        />
      </label>
      <button disabled={!n}>Reserve</button>
    </>
  );
}
export function Heart() {
  const [hover, set] = useState(false);
  return (
    <button onMouseEnter={() => set(true)} onMouseLeave={() => set(false)}>
      {hover ? "♥" : "♡"} Save to wishlist
    </button>
  );
}
