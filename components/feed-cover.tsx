"use client";

import Image from "next/image";
import { useState } from "react";
import { defaultArticleCover } from "@/lib/articles/cover";

export default function FeedCover({src,first}:{src:string;first:boolean}){
  const [failed,setFailed]=useState(false);
  const cover=failed?defaultArticleCover:src;
  return <Image unoptimized width={320} height={180} alt="" src={cover}
    className={cover===defaultArticleCover?"rp-elf":undefined}
    loading={first?"eager":"lazy"} onError={()=>setFailed(true)}/>;
}
