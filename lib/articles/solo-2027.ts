import type { ArticleSection } from "./types";

// Bind this layout to the original CMS entry, including after a URL edit.
export const soloArticleId = "539a14a5-4724-409c-8e25-d46d81a11a00";
export const soloPreviewPath = "/preview/solo-2027/saved";
export const soloCover = {
  src: "/articles/main-solo-2027/cover.webp",
  alt: "Варг, Владыка Теней и Самурай в Lineage 2 Main",
};

export function usesSoloTemplate(row: {id:string; edition:string; category:string}) {
  return row.id === soloArticleId && row.edition === "main" && row.category === "guides";
}

export type SoloRow = {
  title: string;
  description: string;
  content: ArticleSection[] | null;
  published_at: string | null;
  updated_at: string;
  cover: {src?:string; alt?:string} | null;
};
