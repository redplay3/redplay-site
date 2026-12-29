/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { ChevronRight, Eye, ThumbsUp } from "lucide-react";
import {
  type Entry,
  type Video,
  editions,
  classes,
  time,
  day,
} from "@/lib/realm/model";
export function Pick({
  e,
  id,
  set,
  any = true,
}: {
  e: number;
  id: string;
  set: (s: string) => void;
  any?: boolean;
}) {
  return (
    <select aria-label="Класс" value={id} onChange={(x) => set(x.target.value)}>
      {any && <option value="">Все классы</option>}
      {classes(e).map((h) => (
        <option key={h[0]} value={h[0]}>
          {h[1]}
        </option>
      ))}
    </select>
  );
}
export function List({
  entries,
  limit = 6,
}: {
  entries: Entry[];
  limit?: number;
}) {
  const [n, more] = useState(limit);
  return (
    <div className="r-list">
      {entries.slice(0, n).map((a) => (
        <a key={a.path} href={a.path}>
          <div>
            <small>
              {day(a.day)} · {a.versions.map((i) => editions[i]).join(" / ")}
            </small>
            <strong>{a.title}</strong>
          </div>
          <ChevronRight size={18} />
        </a>
      ))}
      {n < entries.length && (
        <button className="r-action" onClick={() => more(n + 12)}>
          Ещё материалы · {entries.length - n}
        </button>
      )}
    </div>
  );
}
export function Videos({
  videos,
  heading = "Видео по теме",
}: {
  videos: Video[];
  heading?: string;
}) {
  const [kind, set] = useState(""),
    [n, more] = useState(6);
  const groups = [
    ["", "Все"],
    ["videos", "Ролики"],
    ["shorts", "Shorts"],
    ["streams", "Стримы"],
  ];
  const items = videos.filter((v) => !kind || kind === v.kind);
  return (
    <section className="r-section">
      <div className="r-between">
        <h2>
          {heading} <small>{videos.length}</small>
        </h2>
        <div className="r-tabs">
          {groups.map(([k, title]) => (
            <button
              key={k}
              aria-pressed={kind === k}
              onClick={() => {
                set(k);
                more(6);
              }}
            >
              {title} {k && videos.filter((x) => x.kind === k).length}
            </button>
          ))}
        </div>
      </div>
      <div className="r-grid">
        {items.slice(0, n).map((v) => (
          <a
            key={v.id}
            target="_blank"
            rel="noopener"
            data-play={v.id}
            href={"https://youtu.be/" + v.id}
          >
            <div className="r-thumb">
              <img
                alt=""
                loading="lazy"
                src={"https://i.ytimg.com/vi/" + v.id + "/mqdefault.jpg"}
              />
              <b>{time(v.seconds)}</b>
            </div>
            <strong>{v.title}</strong>
            <small className="r-meta">
              <Eye size={15} />
              {v.views?.toLocaleString("ru") ?? "—"}{" "}
              {v.likes != null && (
                <>
                  <ThumbsUp size={14} />
                  {v.likes}
                </>
              )}
              <span>{day(v.publishedAt)}</span>
            </small>
          </a>
        ))}
      </div>
      {!items.length && <p>В этом формате пока нет материалов.</p>}
      {items.length > n && (
        <button className="r-action" onClick={() => more(n + 9)}>
          Показать ещё · {items.length - n}
        </button>
      )}
    </section>
  );
}
