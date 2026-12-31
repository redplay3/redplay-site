// Run with node --test tests/recommendations.mjs (Node 24).
import test from "node:test";
import assert from "node:assert/strict";
import { choose } from "../lib/articles/recommendations.ts";

const base={id:"source",path:"/source",title:"Самурай в Lineage 2 Main",tags:["Самурай"],edition:"main",date:"2026-10-02",category:"classes",views:10,video:"embedded"};
const stories=["a","b","c","d"].map((id,i)=>({...base,id,path:"/"+id,views:10+i}));
const films=["v1","v2","v3","v4"].map((id,i)=>({id,kind:"videos",title:"Самурай в Main",editions:["main"],views:20+i,date:base.date}));

test("Reserve manual positions before ranking, and ignore the current article and video",()=>{
  const result=choose(base,[base,...stories],[...films,{...films[0],id:"embedded"}],{
    article_ids:[null,"d",null],video_ids:[null,null,"v4"],
  });
  assert.deepEqual(result.articles.map(x=>x.id),["c","d","b"]);
  assert.deepEqual(result.videos.map(x=>x.id),["v3","v2","v4"]);
});
test("Invalid, stale or repeated pins cannot leave duplicate cards",()=>{
  const result=choose(base,stories,films,{article_ids:["gone","a","a"],video_ids:["embedded","gone","gone"]});
  assert.equal(new Set(result.articles.map(x=>x.id)).size,3);
  assert.equal(new Set(result.videos.map(x=>x.id)).size,3);
});
test("Unrelated films and Shorts are not automatic filler. A manual selection is respected",()=>{
  const other={...films[0],title:"Разбор аукциона",editions:["essence"]};
  const shorts={...films[1],kind:"shorts"};
  const pool=[other,shorts];
  assert.deepEqual(choose(base,[],pool).videos,[null,null,null]);
  assert.equal(choose(base,[],pool,{article_ids:[],video_ids:[null,shorts.id]}).videos[1].id,shorts.id);
});
test("The headline takes precedence over a secondary version tag",()=>{
  const source={...base,title:"Обновление в Корее",tags:["Basic","Essence"]};
  const videos=[{...films[0],title:"Новости Basic"},{...films[1],title:"Изменения в Корее"}];
  assert.equal(choose(source,[],videos).videos[0].id,"v2");
});
