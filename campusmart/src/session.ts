import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { db } from "./db";
async function currentUser(path: string) {
  const token = (await cookies()).get("session")?.value;
  const [u] = token
    ? await db`select u.id,u.name,u.email,u.role,v.id vendor,v.status,v.slug,v.description,v.name shop from sessions s join users u on u.id=s.user_id left join vendors v on v.owner_id=u.id where token=${token} and expires>now()`
    : [];
  if (!u) redirect("/login?next=" + encodeURIComponent(path));
  return u;
}
export async function vendorProfile() {
  const u = await currentUser("/vendor/dashboard");
  if (u.role !== "vendor" || !u.vendor) notFound();
  return u;
}
export async function requireUser(role: string, path = "/account") {
  const u = await currentUser(path);
  if (u.role !== role) notFound();
  if (role === "vendor" && u.status !== "approved")
    redirect("/vendor/dashboard");
  return u;
}
