import { db, Item } from "@/db";
import { Grid, tags } from "@/store";
import { notFound } from "next/navigation";
import Link from "next/link";
type Props = { params: Promise<{ path: string[] }> };
export async function generateStaticParams() {
  return ["books", "art", "gear", "tech"].map((x) => ({ path: [x] }));
}
async function info(k: string) {
  "use cache";
  tags();
  return (await db`select * from categories where path=${k}`)[0] ?? null;
}
async function get({ params }: Props) {
  const k = (await params).path.join("/");
  return (await info(k)) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const x = await get(p);
  return {
    title: x.name,
    description: x.description || "Explore " + x.name + " on campus",
    openGraph: { images: ["/hero.png"] },
  };
}
async function Body({ k }: { k: string }) {
  "use cache";
  tags();
  const items = await db<
    Item[]
  >`select * from catalogue where path=${k} or path like ${k + "/%"} order by id limit 48`;
  return <Grid items={items} />;
}
export default async function Page(p: Props) {
  const x = await get(p);
  return (
    <>
      <h1>{x.name}</h1>
      <p>{x.description}</p>
      <Link href={"/products?category=" + x.path}>Browse all →</Link>
      <Body k={x.path} />
    </>
  );
}
