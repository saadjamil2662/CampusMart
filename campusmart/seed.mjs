import postgres from "postgres";
import bcrypt from "bcryptjs";
import fs from "node:fs";
const db = postgres(process.env.DATABASE_URL);
const hosted = process.argv.includes("--hosted-demo");
if (hosted && !process.env.DATABASE_URL?.includes("sslmode=require"))
  throw Error("Expected a fresh hosted Postgres database with SSL required");
const hash = hosted
  ? "disabled"
  : await bcrypt.hash(process.env.DEMO_PASSWORD, 12);
await db.begin(async (s) => {
  await s.file("migrations/001.sql");
  await s`insert into users(email,name,password_hash,role) select (case when i=1 then 'admin' when i<=51 then 'vendor'||(i-1) else 'buyer'||(i-51) end)||'@campus.test','Member '||i,${hash},case when i=1 then 'admin' when i<=51 then 'vendor' else 'buyer' end from generate_series(1,551)i`;
  await s`insert into vendors(owner_id,slug,name,description,status) select i+1,'studio-'||i,(array['North Gate','Atlas','Ink & Co','Orbit','Quad'])[1+(i-1)%5]||' '||((i-1)/5+1),'Student-run shop. Collect near the library after confirmation.',case when i=50 then 'pending' else 'approved' end from generate_series(1,50)i`;
  await s`insert into categories(parent_id,slug,name,path) values(null,'books','Books','books'),(null,'tech','Tech','tech'),(null,'art','Art supplies','art'),(null,'gear','Campus gear','gear'),(1,'engineering','Engineering','books/engineering'),(5,'mechanics','Mechanics','books/engineering/mechanics')`;
  await s`insert into products(vendor_id,category_id,title,description,price_cents,stock,status) select 1+(i-1)%50,(array[1,2,3,4,6,2,3,4])[1+(i-1)%8],(array['Second-hand calculus textbook','Wireless headphones','Watercolour set','Canvas daypack','Engineering mechanics','USB-C keyboard','Sketchbook','Steel water bottle'])[1+(i-1)%8]||case when i<=8 then '' else ' · '||(1+(i-1)/8) end,'Available for campus pickup. Check the item in person before paying at collection.',(5+i*13%85)*100,3+i%10,'published' from generate_series(1,2000)i`;
  await s`insert into orders(buyer_id,status,total_cents) select 52+(i-1)%500,'completed',price_cents from generate_series(1,5000)i join products on id=1+(i-1)%2000 order by i`;
  await s`insert into order_items select id,1+(id-1)%2000,1,total_cents from orders`;
  await s`insert into reviews(product_id,user_id,rating,body) values(1,52,5,'Clean pages and the worked examples are easy to follow.')`;
  await s.file("migrations/003.sql");
  if (hosted) {
    for (const account of ["admin", "vendor1", "buyer1"]) {
      const secret = process.env[account.toUpperCase() + "_PASSWORD"];
      if (!secret || secret.length < 20)
        throw Error("Set individual hosted login passwords first");
      await s`update users set password_hash=${await bcrypt.hash(secret, 12)} where email=${account + "@campus.test"}`;
    }
    await s.file("migrations/002.sql");
    return;
  }
  await s`analyze`;
  const queries = [
    "select * from orders where buyer_id=52 order by id desc",
    "select * from products where vendor_id=1 order by id desc",
    "select * from order_items where product_id=1",
    "select id from products order by id offset 1900 limit 12",
    "select id from products where id>1900 order by id limit 12",
  ];
  for (const phase of ["before", "after"]) {
    if (phase === "after") await s.file("migrations/002.sql");
    let log = "";
    for (const q of queries)
      log +=
        q +
        "\n" +
        (await s.unsafe("explain analyze " + q))
          .map((x) => x["QUERY PLAN"])
          .join("\n") +
        "\n\n";
    fs.writeFileSync(phase + ".txt", log);
  }
});
await db.end();
