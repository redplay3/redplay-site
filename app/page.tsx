import Portal from "@/components/portal";
import HomePage, { type PublishedArticle } from "./home-client";
import { createPublicClient } from "@/lib/supabase/public";

// Articles are edited directly in Supabase, outside Next.js' cache lifecycle.
// Keep the homepage data-driven so a newly published article updates the hero,
// edition filters and cards immediately instead of waiting for a stale ISR page.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home({searchParams}:{searchParams:Promise<{classic?:string}>}) {
  const supabase = createPublicClient();
  const { data } = supabase
    ? await supabase
        .from("articles")
        .select("id,title,description,label,cover,edition,category,slug,tags,published_at,updated_at")
        .eq("status", "published").lte("published_at",new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(20)
    : { data: null };

  if ((await searchParams).classic !== "1") return <Portal articles={data || []}/>;
  return <HomePage initialArticles={(data || []) as PublishedArticle[]} />;
}
