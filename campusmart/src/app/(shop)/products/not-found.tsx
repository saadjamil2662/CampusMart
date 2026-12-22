import Link from "next/link";
export default function Missing() {
  return (
    <main>
      <h1>Listing unavailable</h1>
      <Link href="/products">Browse listings</Link>
    </main>
  );
}
