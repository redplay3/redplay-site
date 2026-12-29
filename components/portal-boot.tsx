"use client";

import {useEffect} from "react";
import {createPublicClient} from "@/lib/supabase/public";
import {request as vote} from "./page-feedback";
import {subscribeToTheme, updateTheme} from "./theme-provider";
import calendar from "@/lib/portal/calendar.json";

export default function PortalBoot({article}:{article?:{title:string;content:unknown}}){
  useEffect(()=>{
    const unsubscribe = subscribeToTheme(() => window.dispatchEvent(new Event("rp:theme")));
    if(document.getElementById("redplay-edition")) return unsubscribe;
    const client=createPublicClient();
    async function snapshot(){
      if (!client) throw Error();
      const [news,week,articles] = await Promise.all([
        client.from("rp_portal_feed").select("source_url,published_at,editions,label,title,category,summary,extra,related_slug,origin").eq("visible",true).order("published_at",{ascending:false}).limit(80),
        client.from("rp_portal_popular").select("page_key,day,n").order("n",{ascending:false}),
        client.from("articles").select("slug,title,edition,category,published_at").eq("status","published").lte("published_at",new Date().toISOString()).order("published_at",{ascending:false}).limit(250)
      ]);
      if(!news.data||!week.data||!articles.data) throw Error();
      return {news:news.data,week:week.data,articles:articles.data,events:calendar.events,time:Date.now(),reviews:{},cover:null,videoTime:Math.floor(Date.now()/1800000)};
    }
    Object.assign(window,{rpSite:{article,updateTheme,vote,snapshot,poll:calendar.poll}});
    const script=document.createElement("script");
    script.src="/portal/magazine.js?v=11.1";script.id="redplay-edition";
    document.body.appendChild(script);
    return unsubscribe;
  },[article]);
  return null;
}
