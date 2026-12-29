import Portal from "@/components/portal";
import EditionFeed from "@/components/edition-feed";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { ArticleEdition } from "@/lib/articles/types";
import { absoluteUrl, editionSeo, safeJsonLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Params = { edition: string };

function validEdition(value: string): value is ArticleEdition {
  return value === "main" || value === "essence" || value === "special-project";
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { edition } = await params;
  if (!validEdition(edition)) return {};
  const info = editionSeo[edition];
  const title = `${info.label}: новости, гайды и база знаний | RedPlay`;
  return {
    title: { absolute: title },
    description: info.description,
    keywords: info.keywords,
    alternates: { canonical: `/lineage-2/${edition}` },
    openGraph: { type: "website", locale: "ru_RU", url: `/lineage-2/${edition}`, siteName: "RedPlay", title, description: info.description, images: [{ url: edition === "main" ? "/game-main.webp" : "/game-essence.webp", alt: info.label }] },
    twitter: { card: "summary_large_image", title, description: info.description, images: [edition === "main" ? "/game-main.webp" : "/game-essence.webp"] },
  };
}

export default async function EditionPage({ params }: { params: Promise<Params> }) {
  const { edition: rawEdition } = await params;
  if (!validEdition(rawEdition)) notFound();
  const info = editionSeo[rawEdition];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: info.label, description: info.description, url: absoluteUrl(`/lineage-2/${rawEdition}`), inLanguage: "ru-RU", isPartOf: { "@id": `${SITE_URL}/#website` } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: info.label, item: absoluteUrl(`/lineage-2/${rawEdition}`) },
      ] },
    ],
  };

  return <Portal current={"/lineage-2/"+rawEdition}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}/>
    <EditionFeed edition={rawEdition}/>
  </Portal>;
}
