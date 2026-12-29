import { NextResponse } from "next/server";

const serverNames = {
  Main: [
    "Blackbird", "Elcardia",
    "Hatos", "Cadmus 2023",
    "Aden", "Rune",
  ],
  "Special Project": [
    "Wolf1", "Wolf2", "Eva1",
    "Eva2", "Samurai1", "Samurai2",
  ],
  Essence: [
    "Amethyst", "Peach", "Lilac",
  ],
};

export async function GET() {
  const groups = Object.fromEntries(Object.entries(serverNames).map(([edition,names]) =>
    [edition, names.map(name => ({name, online: null as number | null}))]
  ));
  let live = false;

  try {
    const response = await fetch("https://l2on.net/", { next: { revalidate: 300 } });
    if (response.ok) {
      const html = await response.text();
      // Read each server's own row: flattening the page can match navigation
      // names to unrelated numbers, or miss counts stored in data attributes.
      const counts = new Map<string, number>();
      for (const row of html.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
        const count = row[1].match(/\bdata-c=["'](\d+)["']/i);
        const name = row[2].match(/<a\b[^>]*\btarget=[^>]*>([^<]+)<\/a>/i);
        if (count && name) counts.set(name[1].trim().toLowerCase(), Number(count[1]));
      }
      let found = 0;
      for (const servers of Object.values(groups)) {
        for (const server of servers) {
          const count = counts.get(server.name.toLowerCase());
          if (count !== undefined) { server.online = count; found += 1; }
        }
      }
      live = found > 0;
    }
  } catch {}

  return NextResponse.json({ groups, updatedAt: new Date().toISOString(), live }, {
    headers: { "Cache-Control": live ? "public, s-maxage=300, stale-while-revalidate=600" : "no-store" },
  });
}
