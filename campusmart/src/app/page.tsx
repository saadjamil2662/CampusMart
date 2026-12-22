import Departments from "./_components/departments";
import Shop from "./(shop)/layout";
import Link from "next/link";
import { Grid, tags } from "@/store";
import { Item, db } from "@/db";
import Mascot from "./_components/mascot";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
export default async function Home() {
  "use cache";
  tags();
  const items = await db<Item[]>`select * from catalogue order by id limit 8`;
  return (
    <Shop>
      <section className="launch">
        <div className="intro">
          <div className="campus">
            <MapPin size={16} strokeWidth={2.6} /> COMSATS · ISLAMABAD
          </div>
          <h1>
            Your campus.
            <br />
            <em>Your market.</em>
          </h1>
          <p>
            Shop student-run stores, reserve your finds and pick them up between
            classes.
          </p>
          <Link className="action" href="/products">
            Explore listings <ArrowRight size={20} />
          </Link>
        </div>
        <Mascot />
      </section>
      <div className="shelf">
        <h2>Featured finds</h2>
        <Link href="/products">
          View all <ArrowUpRight size={18} />
        </Link>
      </div>
      <Departments>
        <Grid items={items} />
      </Departments>
    </Shop>
  );
}
