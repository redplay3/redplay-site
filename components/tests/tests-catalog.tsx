"use client";

import { useState, useSyncExternalStore } from "react";
import { ChartNoAxesColumn, ChevronRight, LayoutGrid, List, Search } from "lucide-react";
import FeedCover from "../feed-cover";
import { PageFeedback } from "../page-feedback";
import { youtubeVideoId } from "@/lib/tests/video";
import type { TestEdition, TestKind, TestRecord } from "@/lib/tests/types";

type Filter = "all" | TestKind;
const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "Все" },
  { id: "class-comparison", label: "Классы" },
  { id: "location-comparison", label: "Локации" },
];

const editionLabels: Record<TestEdition, string> = {
  main: "Main",
  "essence-special": "Essence и Special",
};

const layoutKey = "redplay:portal:archiveStyle";
function savedGrid() {
  try { return localStorage.getItem(layoutKey) === '"grid"'; }
  catch { return false; }
}
function onLayoutChange(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}
const normalize = (s: string) => s.toLowerCase().replaceAll("ё", "е");

export function TestsCatalog({ tests }: { tests: TestRecord[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<boolean>();
  const preference = useSyncExternalStore(onLayoutChange, savedGrid, () => false);
  const grid = selection ?? preference;
  function layout(cards: boolean) {
    setSelection(cards);
    try { localStorage.setItem(layoutKey, JSON.stringify(cards ? "grid" : "rows")); }
    catch { /* Keep the selected layout for this visit. */ }
  }

  const words = normalize(query.trim()).split(/\s+/);
  const matches = tests.filter(test => {
    const text = normalize([test.title, test.question, test.summary, editionLabels[test.edition],
      ...test.contenders.map(c => c.name), ...test.scenarios.map(s => s.name)].join(" "));
    return words.every(word => text.includes(word));
  });
  const visible = matches.filter(test => filter === "all" || test.kind === filter);

  return <>
    <div className="archiveHead">
      <h1>Тесты</h1>
      <label><Search size={18} aria-hidden/><input type="search" placeholder="Найти в тестах"
        aria-label="Найти в тестах" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <div className="viewSwitch" role="group" aria-label="Вид тестов">
        <button type="button" aria-label="Список" title="Список" aria-pressed={!grid} onClick={() => layout(false)}><List size={18}/></button>
        <button type="button" aria-label="Сетка" title="Сетка" aria-pressed={grid} onClick={() => layout(true)}><LayoutGrid size={18}/></button>
      </div>
    </div>
    <div id="testCategories" role="group" aria-label="Фильтр тестов">
      {filters.map(({id, label}) => <button key={id} type="button" aria-pressed={filter === id}
        onClick={() => setFilter(id)}>{label} <span>{matches.filter(t => id === "all" || t.kind === id).length}</span></button>)}
      <button type="button" data-open="tests" className="quickChart" aria-haspopup="dialog"><ChartNoAxesColumn size={17}/>Сравнить опыт</button>
    </div>
    <div id="testEntries" className={grid ? "asGrid" : undefined}>
      {visible.map((test, i) => {
        const video = youtubeVideoId(test.video.url);
        const href = `/lineage-2/tests/${test.slug}`;
        return <article className="libraryEntry" key={test.id}>
          <div className="thumb"><FeedCover src={video ? `https://i.ytimg.com/vi/${video}/mqdefault.jpg` : "/game-essence.webp"} first={i === 0}/></div>
          <div>
            <div className="meta"><strong>{editionLabels[test.edition]}</strong> · {test.kind === "class-comparison" ? "Классы" : "Локации"}</div>
            <h2><a href={href}>{test.title}</a></h2>
            <p>{test.question}</p>
            <small>{test.sampleLabel}</small>
            <div className="testRating"><PageFeedback pageKey={href} countView={false}/></div>
          </div>
          <ChevronRight size={18} aria-hidden/>
        </article>;
      })}
      {!visible.length && <p role="status">Тестов не найдено. <button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>Сбросить фильтры</button></p>}
    </div>
  </>;
}
