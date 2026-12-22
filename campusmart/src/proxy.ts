import { db } from "./db";
import { NextRequest, NextResponse } from "next/server";
export async function proxy(r: NextRequest) {
  if (!r.cookies.has("session")) {
    const url = new URL("/login", r.url);
    url.searchParams.set("next", r.nextUrl.pathname + r.nextUrl.search);
    return NextResponse.redirect(url);
  }
  const m = r.nextUrl.pathname.match(/^\/account\/orders\/([0-9]{1,9})$/);
  if (m && !r.headers.has("rsc")) {
    const token = r.cookies.get("session")?.value || "";
    const rows =
      await db`select 1 from sessions s join users u on s.user_id=u.id join orders o on o.buyer_id=u.id where s.token=${token} and s.expires>now() and u.role='buyer' and o.id=${Number(m[1])}`;
    if (!rows.length)
      return new NextResponse(
        '<html lang="en"><title>Order unavailable</title><body style="font:20px Arial;padding:12%;color:#16483f"><h1>404 · Order unavailable</h1><p>This order could not be found.</p></body></html>',
        {
          status: 404,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
          },
        },
      );
  }
}
export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*"],
};
