import { db, Item } from "@/db";
import { Grid, tags } from "@/store";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return [{ slug: "studio-1" }];
}
async function info(k: string) {
  "use cache";
  tags();
  return (
    (
      await db`select * from vendors where status='approved' and slug=${k}`
    )[0] ?? null
  );
}
async function get({ params }: Props) {
  const k = (await params).slug;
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
  >`select * from catalogue where slug=${k} order by id limit 48`;
  return <Grid items={items} />;
}
export default async function Page(p: Props) {
  const x = await get(p);
  return (
    <>
      <h1>{x.name}</h1>
      <p>{x.description}</p>
      <Body k={x.slug} />
    </>
  );
}
