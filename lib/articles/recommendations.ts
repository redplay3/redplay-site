export type Story = {
  id:string; title:string; path:string; edition:string; category:string;
  tags:string[]; image:string; date:string; label:string; views:number; video:string;
};
export type Film = {
  id:string; title:string; date:string; views:number; image:string;
  seconds:number; editions:string[]; kind:string;
};
export type Pins = {article_ids:(string|null)[]; video_ids:(string|null)[]};
export const emptyPins:Pins={article_ids:[null,null,null],video_ids:[null,null,null]};
export const standalone:Story[]=[
  ["samurai","Самурай в Lineage 2 Main","/lineage-2/classes/main/samurai","classes","Самурай"],
  ["warg","Варг в Lineage 2 Main","/lineage-2/classes/main/warg","classes","Варг"],
  ["replica","Обновление Replica в Lineage 2 Main","/lineage-2/main/updates/replica","updates","Replica"],
].map(([id,title,path,category,tag])=>({id,title,path,category,edition:"main",tags:[tag],date:"",label:"Main",image:"",views:0,video:id==="replica"?"eXb8yeCAmG4":""}));

const topics=[
  /самура|samurai/, /варг|wolf waker/, /нокс|nox/, /барц|bartz/, /берс|doombringer/,
  /маэстро|ремесленник|maestro/, /кладоискател|искател.{1,3}удачи|спойл/, /полковод|авангард/,
  /атрибут|стихи[йя]|камни атт/, /древни.{1,3}руин/, /реплик|replica/, /forged in battle/,
  /коре[яеиюй]|korea/, /4game|фогейм/, /баланс|ребаланс/, /basic|lite|бейсик|лайт/,
  /фарм|заработ|доход/, /прокач|старт|начать|с нуля|нович|кем играть/, /класс|професси/,
  /умени|скилл|заточк/, /камн.{1,3}рун|укр/, /акци[яию]|подар|событи|ивент/, /обновлен|патч/,
  /экипиров|снаряжен|оружи|доспех/, /аукцион/, /босс|рейд/, /затрат|расход|стоимост|цен[аыу]/, /зон[ыа]|локаци|спот/,
  /экипиров|атрибут|снаряжен|оружи|доспех|заточк|усилени/, /автоохот|фарм|спот|прокач|эксп|опыта/,
];
function signals(text:string){
  const str=text.toLowerCase().replaceAll("ё","е");
  const words=new Set(str.split(/[^\p{L}\d]+/u).filter(w=>w.length>=5 &&
    !/^(lineage|redplay|essence|special|project|обновление|классы|декабря|октября|сентября|которые|теперь|после|новости|новый|гайд)$/.test(w)));
  return {words, matches:topics.map(r=>r.test(str))};
}
function versions(story:Story) {
  const tags=story.tags.join(" ").toLowerCase();
  const set=new Set([story.edition.replace("special-project","special")]);
  if(/main|мейн/.test(tags))set.add("main");
  if(/essence/.test(tags))set.add("essence");
  if(/special/.test(tags))set.add("special");
  if(/basic|lite/.test(tags))set.add("basic");
  return set;
}
function place<T extends {id:string}>(all:T[], automatic:T[], pins:(string|null)[]){
  const taken=new Set<string>();
  const fixed=[0,1,2].map(i=>{
    const hit=all.find(item=>item.id===pins[i]&&!taken.has(item.id));
    if(hit)taken.add(hit.id);
    return hit;
  });
  const queue=automatic.filter(item=>!taken.has(item.id));
  return fixed.map(item=>item||queue.shift()||null);
}
export function choose(source:Story, articles:Story[], videos:Film[], pins:Pins=emptyPins){
  const primary=signals(source.title+" "+source.tags.join(" ")), title=signals(source.title), editions=versions(source);
  function rank(item:Story|Film){
    const article="path" in item;
    const test=signals(item.title+(article?" "+item.tags.join(" "):""));
    const shared=test.matches.reduce((n,has,i)=>{
      if(!has||!primary.matches[i])return n;
      const weight=i<12?32:i<16?22:12;
      return n+(title.matches[i]?weight:weight*.35);
    },0);
    const words=[...test.words].filter(w=>primary.words.has(w)).length;
    const same=[...(article?versions(item):item.editions)].some(e=>editions.has(e));
    const topic=shared+Math.min(words,3)*7;
    const age=Math.max(0,Date.now()-Date.parse(item.date))/86400000;
    const score=topic+Number(same)*16+Number(article&&item.category===source.category)*8+
      8/(1+age/50)+Math.min(4,Math.log10(1+item.views));
    return {item,score,relevant:topic>0&&(same||topic>=30)};
  }
  const stories=articles.filter(a=>a.id!==source.id&&a.path!==source.path);
  const films=videos.filter(v=>v.id!==source.video);
  const ordered=stories.map(a=>({...rank(a),item:a})).sort((a,b)=>
    Number(b.relevant)-Number(a.relevant) || (a.relevant?b.score-a.score:0) || b.item.date.localeCompare(a.item.date));
  const auto=films.filter(v=>v.kind==="videos").map(v=>({...rank(v),item:v}))
    .filter(r=>r.relevant).sort((a,b)=>b.score-a.score||b.item.date.localeCompare(a.item.date));
  return {
    articles:place(stories,ordered.map(r=>r.item),pins.article_ids),
    videos:place(films,auto.map(r=>r.item),pins.video_ids),
  };
}
