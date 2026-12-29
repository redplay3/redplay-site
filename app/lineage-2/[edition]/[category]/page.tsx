import Portal from "@/components/portal";
import EditionFeed from "@/components/edition-feed";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articleCategories } from "@/lib/articles/catalog";
import type { ArticleCategory, ArticleEdition } from "@/lib/articles/types";
import { absoluteUrl, categorySeo, editionSeo, safeJsonLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Params = { edition: string; category: string };

function validEdition(value: string): value is ArticleEdition { return value === "main" || value === "essence" || value === "special-project"; }
function validCategory(value: string): value is ArticleCategory { return articleCategories.some((item) => item.value === value); }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { edition, category } = await params;
  if (!validEdition(edition) || !validCategory(category)) return {};
  const editionInfo = editionSeo[edition];
  const categoryInfo = categorySeo[category];
  const title = `${categoryInfo.title} ${editionInfo.shortLabel} | Lineage 2 – RedPlay`;
  const description = `${categoryInfo.description} ${editionInfo.description}`;
  const keywords = [...new Set([...categoryInfo.keywords, ...editionInfo.keywords])];
  const canonical = `/lineage-2/${edition}/${category}`;
  return {
    title: { absolute: title }, description, keywords, alternates: { canonical },
    openGraph: { type: "website", locale: "ru_RU", url: canonical, siteName: "RedPlay", title, description, images: [{ url: edition === "main" ? "/game-main.webp" : "/game-essence.webp", alt: `${categoryInfo.title} ${editionInfo.label}` }] },
    twitter: { card: "summary_large_image", title, description, images: [edition === "main" ? "/game-main.webp" : "/game-essence.webp"] },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { edition: rawEdition, category: rawCategory } = await params;
  if (!validEdition(rawEdition) || !validCategory(rawCategory)) notFound();
  const edition = editionSeo[rawEdition];
  const category = categorySeo[rawCategory];
  const canonical = `/lineage-2/${rawEdition}/${rawCategory}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: `${category.title} ${edition.label}`, description: `${category.description} ${edition.description}`, url: absoluteUrl(canonical), inLanguage: "ru-RU", isPartOf: { "@id": `${SITE_URL}/#website` } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: edition.label, item: absoluteUrl(`/lineage-2/${rawEdition}`) },
        { "@type": "ListItem", position: 3, name: category.title, item: absoluteUrl(canonical) },
      ] },
    ],
  };

  return <Portal current={canonical}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}/>
    <EditionFeed edition={rawEdition} topic={rawCategory}/>
  </Portal>;
}
