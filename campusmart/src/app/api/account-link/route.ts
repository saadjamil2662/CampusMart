import { cookies } from "next/headers";
import { db } from "@/db";
export async function GET() {
  const token = (await cookies()).get("session")?.value;
  const [user] = token
    ? await db`select role from users join sessions on sessions.user_id=users.id where sessions.token=${token} and expires>now()`
    : [];
  const path =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "vendor"
        ? "/vendor/dashboard"
        : user?.role === "buyer"
          ? "/account"
          : "/login";
  return Response.json(
    { path },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
