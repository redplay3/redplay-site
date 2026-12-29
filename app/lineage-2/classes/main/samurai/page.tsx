import Portal from "@/components/portal";
import { PageFeedback } from "@/components/page-feedback";
import Guide from "@/components/realm/samurai-live";
import { createPublicClient } from "@/lib/supabase/public";
import type { Entry } from "@/lib/realm/model";

const path = "/lineage-2/classes/main/samurai";
export const metadata = {
  title: "Самурай в Lineage 2 Main — сборки, умения и Камни Рун",
  description:
    "Подбери экипировку, посчитай Камни Рун, проверь откат Знамения и атрибут для соло-фарма.",
  alternates: { canonical: path },
};
export const revalidate = 300;
async function related(): Promise<Entry[]> {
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
    if (!/самура|samurai/i.test([row.title, ...names].join(" "))) return [];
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
export default async function SamuraiPage() {
  return (
    <Portal current={path}>
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/portal/samurai/layout.css" />
      <main className="wrap realm">
        <Guide items={await related()} />
        <PageFeedback pageKey={path} />
      </main>
    </Portal>
  );
}
