import "./guide-controls.css";
import Portal from "@/components/portal";
import { PageFeedback } from "@/components/page-feedback";
import Guide from "@/components/realm/class-live";
import { createPublicClient } from "@/lib/supabase/public";
import { heroMatch, type Entry } from "@/lib/realm/model";

async function related(id: string): Promise<Entry[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("articles")
    .select("title,slug,category,published_at,content")
    .eq("status", "published")
    .eq("edition", "main")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(100);
  return (data || []).flatMap((row) => {
    const names = Array.isArray(row.content)
      ? row.content.map((x) => String(x?.label || ""))
      : [];
    if (!heroMatch([row.title, ...names].join(" "), id)) return [];
    return [
      {
        title: row.title,
        path: "/lineage-2/main/" + row.category + "/" + row.slug,
        day: row.published_at,
        versions: [1],
        status: "",
        summary: "",
        cover: "",
        parts: names.map((name) => ({ name, text: "", changes: [] })),
      },
    ];
  });
}
export default async function ClassPage({ id }: { id: "samurai" | "warg" }) {
  const path = "/lineage-2/classes/main/" + id;
  return (
    <Portal current={path}>
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/portal/samurai/layout.css" />
      <main className="wrap realm">
        <Guide id={id} items={await related(id)} />
        <PageFeedback mirrorId="class-score-top" pageKey={path} />
      </main>
      <section id="page-discussion" className="wrap" data-path={path} aria-label="Комментарии" tabIndex={-1}>
        <h2>Комментарии</h2>
        <p role="status">Загружаем обсуждение…</p>
      </section>
    </Portal>
  );
}
