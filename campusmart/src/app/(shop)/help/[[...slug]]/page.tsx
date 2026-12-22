import Link from "next/link";
import { notFound } from "next/navigation";
const topics: Record<string, string> = {
  "orders/refunds":
    "Contact the shop at pickup about a refund. CampusMart does not take payments. Bring your order number and receipt.",
  "orders/pickup":
    "Choose Reserve and check Orders for confirmation. Meet the seller on campus and inspect the item before paying.",
  reviews:
    "After the seller completes your order, open the listing to leave one rating and review.",
};
export function generateStaticParams() {
  return [
    { slug: [] },
    ...Object.keys(topics).map((k) => ({ slug: k.split("/") })),
  ];
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const key = (await params).slug?.join("/");
  if (key && !Object.hasOwn(topics, key)) notFound();
  return (
    <>
      <h1>Help centre</h1>
      {key ? (
        <article>
          <h2>{key}</h2>
          {topics[key]}
        </article>
      ) : (
        Object.keys(topics).map((k) => (
          <p key={k}>
            <Link href={"/help/" + k}>{k} →</Link>
          </p>
        ))
      )}
    </>
  );
}
