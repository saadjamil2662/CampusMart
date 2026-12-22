"use client";
import { useSearchParams } from "next/navigation";
export function Notice() {
  const m = useSearchParams().get("notice");
  return m ? <p role="alert">{m}</p> : null;
}
