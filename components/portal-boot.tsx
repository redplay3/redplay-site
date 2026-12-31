"use client";

import {useEffect} from "react";
import {createPublicClient} from "@/lib/supabase/public";
import {newsSeries} from "@/lib/articles/news-issue";
import {FeedScores,request as vote} from "./page-feedback";
import {subscribeToTheme, updateTheme} from "./theme-provider";
import {articleCoverUrl,defaultArticleCover} from "@/lib/articles/cover";
import HomeOnline from "./home-online";
import calendar from "@/lib/portal/calendar.json";

export default function PortalBoot({article,covers,home}:{home:boolean;covers:Record<string,string>;article?:{title:string;content:unknown;updated?:string}}){
  useEffect(()=>{
    // Resolve bookmarks from the retired homepage before mounting the magazine.
    if(location.pathname==="/" && location.hash==="#pulse"){
      location.replace("/lineage-2/online");
      return;
    }
    const url=new URL(location.href);
    if(url.searchParams.has("classic")){
      url.searchParams.delete("classic");
      history.replaceState(history.state,"",url);
    }
    const unsubscribe = subscribeToTheme(() => window.dispatchEvent(new Event("rp:theme")));
    if(document.getElementById("redplay-edition")) return unsubscribe;
    const client=createPublicClient();
    async function snapshot(){
      if (!client) throw Error();
      const [news,week,articles] = await Promise.all([
        client.from("rp_portal_feed").select("source_url,published_at,editions,label,title,category,summary,extra,related_slug,origin").eq("visible",true).order("published_at",{ascending:false}).limit(80),
        client.from("rp_portal_popular").select("page_key,day,n").order("n",{ascending:false}),
        client.from("articles").select("slug,title,edition,category,published_at,cover,tags").eq("status","published").lte("published_at",new Date().toISOString()).order("published_at",{ascending:false}).limit(250)
      ]);
      if(!news.data||!week.data||!articles.data) throw Error();
      return {news:news.data,week:week.data,articles:articles.data.map(row=>({...row,series:newsSeries(row),cover:articleCoverUrl(row.cover)})),events:calendar.events,time:Date.now(),reviews:{},cover:null};
    }
    Object.assign(window,{rpSite:{article,covers,defaultArticleCover,updateTheme,vote,snapshot,poll:calendar.poll}});
    const script=document.createElement("script");
    script.src="/portal/magazine.js?v=12.18-poll-warg";script.id="redplay-edition";
    document.body.appendChild(script);
    return unsubscribe;
  },[article,covers]);
  return <><FeedScores/>{home && <HomeOnline/>}</>;
}
