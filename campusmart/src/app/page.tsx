import Shop from "./(shop)/layout";
import Link from "next/link";
import { Grid, categories, tags } from "@/store";
import { Item, db } from "@/db";
import Image from "next/image";
export default async function Home() {
  "use cache";
  tags();
  const items = await db<Item[]>`select * from catalogue order by id limit 8`;
  return (
    <Shop>
      <section className="hero">
        <div>
          <small>THE STUDENT MARKETPLACE</small>
          <h1>Find it on campus.</h1>
          <p>Reserve from student shops. Pick up between classes.</p>
          <Link className="btn" href="/products">
            Explore listings →
          </Link>
        </div>
        <Image
          src="/hero.png"
          alt="Books, headphones and a sketchbook"
          sizes="(max-width: 620px) 85vw, 48vw"
          width={1080}
          height={810}
          priority
        />
      </section>
      <div className="row">
        {categories.map((x) => (
          <Link className="pill" key={x} href={"/categories/" + x}>
            {x}
          </Link>
        ))}
      </div>
      <h2>Featured finds</h2>
      <Grid items={items} />
    </Shop>
  );
}
