import fs from "node:fs/promises";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (/^[a-f0-9-]{36}\.webp$/.test(name)) {
    const data = await fs.readFile("uploads/" + name).catch(() => null);
    if (data)
      return new Response(new Uint8Array(data), {
        headers: { "content-type": "image/webp" },
      });
  }
  return Response.json({ error: "Missing image" }, { status: 404 });
}
