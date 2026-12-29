import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { soloArticleId, soloPreviewPath } from "@/lib/articles/solo-2027";
import SoloTemplate from "@/components/solo-2027/template";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: { absolute: "Предпросмотр черновика | RedPlay" },
  description: null, keywords: null, alternates: null, openGraph: null, twitter: null,
  robots: {index:false, follow:false, nocache:true, noarchive:true},
};

export default async function SavedPreview() {
  const client = await createClient();
  if (!client) notFound();
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError || !auth.user) redirect("/redplay-admin/login");
  const { data: allowed, error } = await client.rpc("is_admin");
  if (error || allowed !== true) notFound();

  const { data: article, error: readError } = await client.from("articles")
    .select("title,description,content,cover,published_at,updated_at")
    .eq("id", soloArticleId).eq("edition","main").eq("category","guides")
    .eq("status","draft").maybeSingle();
  if (readError || !article) notFound();
  return <SoloTemplate article={article} current={soloPreviewPath}/>;
}
