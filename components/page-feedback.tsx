"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, ThumbsDown, ThumbsUp, MessageCircle } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import styles from "./page-feedback.module.css";

type Props = {
  placements?: HTMLElement[];
  compact?: boolean;
  mirrorId?: string;
  onViews?: (path: string, n: number) => void;
  countView?: boolean;
  pageKey: string;
  initialViews?: number;
  label?: string;
};
type Stats = {
  comments: number;
  views: number;
  likes: number;
  dislikes: number;
  mine: -1 | 0 | 1;
};
const count = new Intl.NumberFormat("ru-RU", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("ru-RU");
const day = 86400000;
let temporaryId: string | undefined;

export async function request(
  pageKey: string,
  choice: number | null,
  countView = true,
) {
  const client = createPublicClient();
  if (!client) throw Error("Unavailable");
  const key = "redplay:view:" + pageKey;
  let last = 0;
  let id = (temporaryId ??= crypto.randomUUID());
  try {
    id = localStorage.getItem("redplay:voter") || id;
    localStorage.setItem("redplay:voter", id);
    last = Number(localStorage.getItem(key)) || 0;
  } catch {
    /* Private browsing can block storage. */
  }
  const register =
    countView &&
    ["redplay.stream", "www.redplay.stream"].includes(location.hostname) &&
    choice === null &&
    Date.now() - last >= day;
  const { data, error } = await client.rpc("page_feedback", {
    p_page_key: pageKey,
    p_voter: id,
    p_choice: choice,
    p_view: register,
  });
  if (error || !data) throw Error("Unavailable");
  if (register) {
    try {
      localStorage.setItem(key, String(Date.now()));
    } catch {
      /* Server also deduplicates. */
    }
  }
  if (choice !== null) {
    try {
      localStorage.setItem("redplay:rating:" + pageKey, String(Date.now()));
    } catch {
      /* Cross-tab sync is optional. */
    }
  }
  return data as Stats;
}

export function PageFeedback(props: Props) {
  return <Panel key={props.pageKey} {...props} />;
}

function Panel({
  placements,
  compact = !!placements,
  mirrorId,
  onViews,
  pageKey,
  initialViews,
  label,
  countView = true,
}: Props) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [stats, setStats] = useState<Stats>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      request(pageKey, null, false)
        .then((result) => {
          if (active) {
            setStats(result);
            setFailed(false);
          }
        })
        .catch(() => {});
    };
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) refresh();
    };
    const storage = (e: StorageEvent) => {
      if (e.key === "redplay:rating:" + pageKey) refresh();
    };
    const changed = (e: Event) => {
      if ((e as CustomEvent).detail === pageKey) refresh();
    };
    window.addEventListener("rp:thread-changed", changed);
    window.addEventListener("pageshow", restore);
    window.addEventListener("storage", storage);
    const frame = mirrorId
      ? requestAnimationFrame(() => setHost(document.getElementById(mirrorId)))
      : 0;
    request(pageKey, null, countView)
      .then((result) => {
        if (active) setStats(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("rp:thread-changed", changed);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("storage", storage);
    };
  }, [pageKey, countView, mirrorId]);
  useEffect(() => {
    if (stats) onViews?.(pageKey, stats.views);
  }, [onViews, pageKey, stats]);

  async function send(choice: number | null) {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      setStats(await request(pageKey, choice, countView));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const views = stats?.views ?? initialViews;
  const renderPanel = (inline:boolean) => (
    <span
      className={styles.wrap}
      role="group"
      aria-label={label || "Оценка страницы"}
      aria-busy={busy}
    >
      {label && <span className={styles.label}>{label}</span>}
      <span className={inline ? "score" : styles.bar}>
        <span
          className={inline ? "amt views" : styles.views}
          title={
            views === undefined
              ? "Просмотры"
              : "Просмотры: " + full.format(views)
          }
        >
          <Eye size={17} aria-hidden />
          <span className="sr-only">Просмотры </span>
          {views === undefined ? "—" : (inline ? full : count).format(views)}
        </span>
        {([1, -1] as const).map((value) => {
          const Icon = value === 1 ? ThumbsUp : ThumbsDown;
          const title = value === 1 ? "Нравится" : "Не нравится";
          const total = value === 1 ? stats?.likes : stats?.dislikes;
          const selected = stats?.mine === value;
          return (
            <button
              className={inline ? (value===1 ? "amt likes" : "amt dislikes") : undefined}
              key={value}
              type="button"
              aria-pressed={selected}
              aria-label={
                title + (total === undefined ? "" : ", " + full.format(total))
              }
              title={selected ? "Снять оценку" : title}
              disabled={!stats || busy}
              onClick={() => send(selected ? 0 : value)}
            >
              <Icon
                size={16}
                aria-hidden
                fill={selected && !inline ? "currentColor" : "none"}
              />
              {total === undefined ? "—" : inline ? (total ? full.format(total) : null) : count.format(total)}
            </button>
          );
        })}
        {(mirrorId === "article-end-score" || pageKey.startsWith("/lineage-2/classes/main/")) && <a
          className={inline ? "amt comments" : styles.talk}
          href={pageKey + "#comments"}
          onClick={(e) => {
            if (
              e.ctrlKey ||
              e.metaKey ||
              e.shiftKey ||
              e.altKey ||
              e.button !== 0 ||
              location.pathname !== pageKey
            )
              return;
            const el =
              document.getElementById("page-discussion") ||
              document.getElementById("discussion");
            if (!el) return;
            e.preventDefault();
            history.replaceState(
              history.state,
              "",
              location.pathname + location.search + "#comments",
            );
            el.scrollIntoView({ block: "start", behavior: "instant" });
            el.focus({ preventScroll: true });
          }}
          title="Перейти к комментариям"
          aria-label={
            "Комментарии" +
            (stats?.comments == null ? "" : ", " + full.format(stats.comments))
          }
        >
          <MessageCircle size={16} aria-hidden />
          {stats?.comments == null ? "—" : count.format(stats.comments)}
        </a>}
      </span>
      {failed && (
        <button
          type="button"
          className={styles.retry}
          onClick={() => send(null)}
        >
          Нет связи · Обновить
        </button>
      )}
    </span>
  );
  const panel=renderPanel(compact);
  const votes=(stats?.likes || 0)+(stats?.dislikes || 0);
  if (placements) return placements.map((target,i)=>createPortal(panel,target,String(i)));
  return (
    <>
      {panel}
      {host?.isConnected && createPortal(mirrorId==="article-end-score" ?
        <section className="endRate">
          <div><b>Публикация была полезной?</b>
            {stats && votes>0 && <small>{Math.round(100*stats.likes/votes)}% положительных оценок</small>}
          </div>
          {renderPanel(true)}
        </section> : panel, host)}
    </>
  );
}

export function HomeScores() {
  const [hosts, set] = useState<HTMLElement[]>([]);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      set(
        Array.from(
          document.querySelectorAll<HTMLElement>("#classes [data-class-path]"),
        ),
      ),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  return hosts.map((el) => {
    const path = el.dataset.classPath!;
    return createPortal(
      <PageFeedback pageKey={path} countView={false} />,
      el,
      path,
    );
  });
}

// The magazine replaces the feed on edition changes, pagination and refresh.
// All copies of one story share one read-only initial request and voting state.
export function FeedScores() {
  const [slots, setSlots] = useState<Map<string,HTMLElement[]>>(new Map());
  useEffect(()=>{
    if(document.getElementById("rp-content"))return;
    const update=()=>{
      const groups=new Map<string,HTMLElement[]>();
      document.querySelectorAll<HTMLElement>("[data-feed-score]").forEach(host=>{
        const path=host.dataset.feedScore;
        if(!path || host.closest("[hidden]"))return;
        groups.set(path,[...(groups.get(path)||[]),host]);
      });
      setSlots(groups);
    };
    const observer=new MutationObserver(records=>{
      if(records.some(r=>r.target instanceof Element && r.target.matches("#ownStories,#recentPosts,#articles,#archive")))update();
    });
    for(const id of ["ownStories","recentPosts","archive"]){
      const node=document.getElementById(id);
      if(node)observer.observe(node,{childList:true,subtree:id==="archive"});
    }
    update();
    return ()=>observer.disconnect();
  },[]);
  return Array.from(slots,([path,hosts])=>
    <PageFeedback key={path} pageKey={path} countView={false} placements={hosts}/>);
}
