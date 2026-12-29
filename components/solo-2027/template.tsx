import type { SoloRow } from "@/lib/articles/solo-2027";
import { soloCover } from "@/lib/articles/solo-2027";
import { articleCoverUrl } from "@/lib/articles/cover";
import { articleReadingMinutes } from "@/lib/articles/reading-time";
import { ArticleBlockRenderer } from "@/components/article-block-renderer";
import Portal from "@/components/portal";
import SoloGuide from "./guide";
import "./guide.css";

const date = new Intl.DateTimeFormat("ru-RU", {
  year:"numeric", month:"long", day:"numeric", timeZone:"Europe/Moscow",
});

export default function SoloTemplate({article, current, children}: {
  article: SoloRow; current:string; children?: React.ReactNode;
}) {
  const content = article.content ?? [];
  const source = articleCoverUrl(article.cover || soloCover);
  return <Portal current={current} reader>
    <SoloGuide article={{
      title: article.title, description: article.description, content,
      date: date.format(new Date(article.published_at || article.updated_at)),
      minutes: articleReadingMinutes(content),
      cover: {src:source, alt:article.cover?.alt || article.title},
    }} renderBlock={block=><ArticleBlockRenderer blocks={[block]}/>}>
      {children}
    </SoloGuide>
  </Portal>;
}
