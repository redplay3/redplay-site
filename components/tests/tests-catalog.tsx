"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import FeedCover from "../feed-cover";
import { youtubeVideoId } from "@/lib/tests/video";
import type { TestEdition, TestKind, TestRecord } from "@/lib/tests/types";
import styles from "@/app/lineage-2/tests/tests.module.css";

type Filter = "all" | TestKind;

const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "Все тесты" },
  { id: "class-comparison", label: "Выбор класса" },
  { id: "location-comparison", label: "Выбор локации" },
];

const editionLabels: Record<TestEdition, string> = {
  main: "MAIN",
  "essence-special": "ESSENCE · SPECIAL",
};

export function TestsCatalog({ tests }: { tests: TestRecord[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = useMemo(() => tests.filter((test) => filter === "all" || test.kind === filter), [filter, tests]);

  return <>
    <div className={styles.filters} role="group" aria-label="Фильтр тестов">
      {filters.map((item) => <button key={item.id} type="button" className={filter === item.id ? styles.activeFilter : ""} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
    </div>
    <div className={styles.testList}>
      {visible.map((test,i) => {
        const video=youtubeVideoId(test.video.url);
        return <a className={styles.testRow} href={`/lineage-2/tests/${test.slug}`} key={test.id}>
          <FeedCover src={video?`https://i.ytimg.com/vi/${video}/hqdefault.jpg`:"/game-essence.webp"} first={i===0}/>
          <div>
            <div className={styles.testInfo}><span>{editionLabels[test.edition]}</span>{test.sampleLabel}</div>
            <h2>{test.shortTitle}</h2>
            <p>{test.question}</p>
            <span className={styles.testAction}>Смотреть замеры <ChevronRight size={16}/></span>
          </div>
        </a>;
      })}
    </div>
  </>;
}
