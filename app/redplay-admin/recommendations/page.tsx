import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import PinEditor from "@/components/admin/pin-editor";
import { createClient } from "@/lib/supabase/server";
import { catalog, fields, story } from "@/lib/articles/recommendation-data";
import { standalone } from "@/lib/articles/recommendations";

export default async function RecommendationsPage({searchParams}:{searchParams:Promise<{source?:string}>}){
  const db=await createClient();
  if(!db)redirect("/redplay-admin");
  const {data:auth}=await db.auth.getUser();
  if(!auth.user)redirect("/redplay-admin/login");
  const {data:allowed}=await db.rpc("is_admin");
  if(!allowed)redirect("/redplay-admin/login");
  const {source}=await searchParams;
  const [rows,pins,items]=await Promise.all([
    db.from("articles").select(fields).order("updated_at",{ascending:false}),
    db.from("article_recommendations").select("source_key,article_ids,video_ids"),
    catalog().catch(()=>null),
  ]);
  const sources=[...(rows.data||[]).map(row=>({...story(row),status:row.status})),...standalone.map(s=>({...s,status:"published"}))];
  return <main className="admin-shell"><AdminTopbar/><div className="admin-wrap">
    <div className="admin-head"><div><h1>Рекомендации</h1>
      <p>Выберите материал и закрепите нужные карточки. Остальные места заполнятся автоматически.</p></div>
      <Link href="/redplay-admin">Все публикации</Link>
    </div>
    {rows.error||pins.error||!items
      ? <p role="alert">Не удалось загрузить данные. Обновите страницу перед редактированием.</p>
      : <PinEditor initial={source} sources={sources} saved={pins.data||[]} articles={items.articles} videos={items.videos}/>}
  </div></main>;
}
