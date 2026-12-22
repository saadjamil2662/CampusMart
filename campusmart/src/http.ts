export function error(error: string, status: number) {
  return Response.json({ error }, { status });
}
export async function timed(r: Request, fn: () => Promise<Response>) {
  const start = Date.now();
  let res;
  try {
    res = await fn();
  } catch {
    res = error("Service unavailable", 503);
  }
  console.log(
    JSON.stringify({
      path: new URL(r.url).pathname,
      status: res.status,
      durationMs: Date.now() - start,
    }),
  );
  return res;
}
