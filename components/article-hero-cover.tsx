"use client";

import Image from "next/image";
import { useState } from "react";
import { defaultArticleCover } from "@/lib/articles/cover";

export function ArticleHeroCover({src, alt}: {src:string; alt:string}) {
  const [failed, setFailed] = useState<string>();
  const image = failed === src ? defaultArticleCover : src;
  const onError = image === defaultArticleCover ? undefined : () => setFailed(src);
  return <>
    <Image src={image} alt="" className="article-hero-backdrop" aria-hidden="true" fill sizes="100vw" priority onError={onError}/>
    <Image src={image} alt={image === defaultArticleCover ? "" : alt} className="article-hero-image" fill sizes="(max-width: 1500px) 100vw, 82vw" priority onError={onError}/>
  </>;
}
