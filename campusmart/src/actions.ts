"use server";
import { db } from "./db";
import { requireUser } from "./session";
import { reserve } from "./reserve";
import { amount, qty, safe, key } from "./check";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { updateTag, revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import sharp from "sharp";
import fs from "node:fs/promises";
const attempts = new Map<string, number[]>();
function fail(path: string, message: string): never {
  redirect(
    path +
      (path.includes("?") ? "&" : "?") +
      "notice=" +
      encodeURIComponent(message),
  );
}
export async function auth(register: boolean, data: FormData) {
  const next = safe(String(data.get("next")));
  const vendor = register && data.get("role") === "vendor";
  const path =
    (register ? "/register" : "/login") +
    "?next=" +
    encodeURIComponent(next) +
    (vendor ? "&role=vendor" : "");
  const result = z
    .object({ email: z.email().max(200), password: z.string().min(8).max(64) })
    .safeParse(Object.fromEntries(data));
  if (!result.success)
    fail(path, "Use a valid email and 8 to 64 character password.");
  const email = result.data.email.toLowerCase(),
    pw = result.data.password;
  const recent = (attempts.get(email) || []).filter(
    (t) => Date.now() - t < 60000,
  );
  if (recent.length >= 6) fail(path, "Please wait one minute and retry.");
  attempts.set(email, [...recent, Date.now()]);
  if (register) {
    const name = String(data.get("name") || "").trim();
    if (!name || name.length > 70) fail(path, "Enter your name.");
    const shop = String(data.get("shop") ?? "").trim();
    const about = String(data.get("description") ?? "").trim();
    if (vendor && (!shop || shop.length > 80 || !about || about.length > 600))
      fail(path, "Enter a shop name and a short description.");
    const hash = await bcrypt.hash(pw, 12);
    const created = await db.begin(async (s) => {
      const [owner] =
        await s`insert into users(name,email,password_hash,role) values(${name},${email},${hash},${vendor ? "vendor" : "buyer"}) on conflict (email) do nothing returning id`;
      if (!owner) return false;
      if (vendor)
        await s`insert into vendors(owner_id,slug,name,description,status) values(${owner.id},${"shop-" + owner.id},${shop},${about},'pending')`;
      return true;
    });
    if (!created) fail(path, "Email already registered.");
  }
  const [u] = await db`select * from users where email=${email}`;
  if (!u || !(await bcrypt.compare(pw, u.password_hash)))
    fail(path, "Incorrect email or password.");
  const token = crypto.randomUUID();
  await db`insert into sessions(token,user_id) values(${token},${u.id})`;
  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SITE_URL?.startsWith("https:") ?? true,
    path: "/",
    maxAge: 604800,
  });
  redirect(
    (u.role === "buyer" && !/^\/(admin|vendor)([/?]|$)/.test(next) && next) ||
      (u.role === "buyer"
        ? "/account"
        : u.role === "vendor"
          ? "/vendor/dashboard"
          : "/admin"),
  );
}
export async function logout() {
  const c = await cookies();
  await db`delete from sessions where token=${c.get("session")?.value || ""}`;
  c.delete("session");
  redirect("/");
}
export async function buy(id: number, mode: string, f: FormData) {
  const path = "/products/" + key.parse(id);
  const u = await requireUser("buyer", path);
  if (mode === "reserve") {
    const n = qty.safeParse(f.get("quantity"));
    if (!n.success) fail(path, "Choose 1 to 10 units.");
    const order = await reserve(db, u.id, id, n.data);
    if (!order) fail(path, "Insufficient stock. Try a smaller quantity.");
    redirect("/account/orders/" + order);
  }
  if (mode === "remove") {
    await db`delete from wishlist_items where user_id=${u.id} and product_id=${id}`;
    redirect("/account/wishlist");
  }
  if (!(await db`select id from catalogue where id=${id}`).length) notFound();
  if (mode === "save") {
    await db`insert into wishlist_items values(${u.id},${id}) on conflict do nothing`;
    redirect("/account/wishlist");
  }
  const r = z
    .object({
      rating: z.coerce.number().int().min(1).max(5),
      body: z.string().trim().min(3).max(600),
    })
    .safeParse(Object.fromEntries(f));
  if (!r.success)
    fail(path, "Give 1 to 5 stars and write 3 to 600 characters.");
  const rows =
    await db`insert into reviews(product_id,user_id,rating,body) select ${id},${u.id},${r.data.rating},${r.data.body} where exists(select 1 from orders o join order_items i on i.order_id=o.id where buyer_id=${u.id} and product_id=${id} and status='completed') on conflict do nothing returning id`;
  if (!rows.length)
    fail(path, "You may review once after a completed purchase.");
  revalidatePath(path);
}
export async function edit(id: number, f: FormData) {
  const u = await requireUser("vendor"),
    path = "/vendor/products";
  if (f.get("delete")) {
    await db`update products set status='removed' where id=${key.parse(id)} and vendor_id=${u.vendor}`;
  } else {
    const back = path + (id ? "/" + id + "/edit" : "/new");
    const r = z
      .object({
        title: z.string().trim().min(2).max(100),
        description: z.string().trim().min(4).max(1200),
        price: amount,
        stock: z.coerce.number().int().min(0).max(100000),
        category: key,
        status: z.enum(["draft", "published"]),
      })
      .safeParse(Object.fromEntries(f));
    if (!r.success) fail(back, "Check title, description, price and stock.");
    const p = r.data;
    if (!(await db`select id from categories where id=${p.category}`).length)
      notFound();
    const files = f
      .getAll("photos")
      .filter((x): x is File => x instanceof File && x.size > 0);
    if (files.length > 5) fail(back, "Choose up to five images.");
    const urls: string[] = [];
    const photos = new Map<string, Buffer>();
    for (const file of files) {
      if (
        file.size > 2000000 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        fail(back, "Use PNG, JPEG or WebP under 2 MB.");
      const pic = sharp(await file.arrayBuffer(), {
        limitInputPixels: 24000000,
      });
      const meta = await pic.metadata().catch(() => null);
      if (!meta || "image/" + meta.format !== file.type)
        fail(back, "Invalid image.");
      const name = crypto.randomUUID() + ".webp";
      const image = await pic
        .rotate()
        .resize({ width: 1400, withoutEnlargement: true })
        .webp()
        .toBuffer();
      if (process.env.VERCEL) photos.set(name, image);
      else {
        await fs.mkdir("uploads", { recursive: true });
        await fs.writeFile("uploads/" + name, image);
      }
      urls.push("/media/" + name);
    }
    await db.begin(async (s) => {
      const data = {
        title: p.title,
        description: p.description,
        price_cents: p.price,
        stock: p.stock,
        category_id: p.category,
        status: p.status,
        vendor_id: u.vendor,
      };
      const [row] = id
        ? await s`update products set ${s(data)},updated_at=now() where id=${id} and vendor_id=${u.vendor} and status!='removed' and stock=${Number(f.get("original"))} returning id`
        : await s`insert into products ${s(data)} returning id`;
      if (!row) fail(path, "Stock or listing changed. Reopen the editor.");
      for (const [name, data] of photos) {
        await s`insert into media_files(name,bytes) values(${name},${data})`;
      }
      if (urls.length)
        await s`delete from product_images where product_id=${row.id}`;
      for (const [i, url] of urls.entries())
        await s`insert into product_images values(${row.id},${url},${i})`;
    });
  }
  updateTag("products");
  redirect(path);
}
export async function manage(mode: string, id: number, f: FormData) {
  key.parse(id);
  const status = String(f.get("status"));
  if (mode === "order" || mode === "profile") {
    const u = await requireUser("vendor");
    if (mode === "profile") {
      const name = String(f.get("name") || "").trim(),
        desc = String(f.get("description") || "").trim();
      if (!name || name.length > 80 || desc.length > 600)
        fail("/vendor/dashboard", "Check your profile fields.");
      await db`update vendors set name=${name},description=${desc} where owner_id=${u.id}`;
    } else {
      if (!["confirmed", "completed", "cancelled"].includes(status)) notFound();
      await db.begin(async (s) => {
        const [row] =
          await s`update orders o set status=${status} from order_items i join products p on p.id=i.product_id where o.id=i.order_id and o.id=${id} and p.vendor_id=${u.vendor} and o.status=${status === "completed" ? "confirmed" : "reserved"} returning i.quantity,p.id`;
        if (!row) fail("/vendor/orders", "Order changed. Refresh and retry.");
        if (status === "cancelled")
          await s`update products set stock=stock+${row.quantity} where id=${row.id}`;
      });
    }
  } else {
    await requireUser("admin");
    if (mode === "review") await db`delete from reviews where id=${id}`;
    if (mode === "product")
      await db`update products set status='removed' where id=${id}`;
    if (mode === "vendor" && ["approved", "suspended"].includes(status))
      await db`update vendors set status=${status} where id=${id}`;
  }
  updateTag("products");
  revalidatePath("/", "layout");
}
