import postgres from "npm:postgres@3.4.7";

// This endpoint accepts only the expiring preview capability for one draft.
const expires = Date.parse("2027-01-05T20:00:00Z");
const digest = "6adf892bd364e34253f23f748f628a64cd197eeb117633744b04daed8ce8bec4";
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
const deny = () => new Response(null, { status: 404, headers });

Deno.serve(async (request: Request) => {
  if (request.method !== "POST" || Date.now() >= expires) return deny();
  const token = request.headers.get("x-solo-preview") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return deny();
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
  if (hash !== digest) return deny();

  const db = Deno.env.get("SUPABASE_DB_URL");
  if (!db) return deny();
  const sql = postgres(db, { prepare: false, max: 1, connect_timeout: 5 });
  try {
    // Fixed, read-only lookup. Neither the id nor any SQL comes from the request.
    const rows = await sql`
      select title, description, content, cover, published_at, updated_at
      from public.articles
      where id = '539a14a5-4724-409c-8e25-d46d81a11a00'
        and edition = 'main' and category = 'guides' and status = 'draft'
    `;
    if (rows.length !== 1) return deny();
    return Response.json(rows[0], { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  } finally {
    await sql.end({ timeout: 1 });
  }
});
