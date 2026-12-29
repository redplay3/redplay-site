"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import css from "./site-analytics.module.css";

const id = "G-8BMP7ZDF6P";
const key = "redplay:analytics:v1";
const allowedPath = (path: string) => path === "/" || /^\/lineage-2(?:\/|$)/.test(path);
const enabledHere = () => ["redplay.stream", "www.redplay.stream"].includes(location.hostname)
  && allowedPath(location.pathname);
type Choice = "yes" | "no" | "ask";
let started = false;
let previous = "";
let enabled = false;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; "ga-disable-G-8BMP7ZDF6P"?: boolean };
function tag(...args: unknown[]) {
  const w = window as AnalyticsWindow;
  // gtag expects an Arguments object in the shared queue.
  function enqueue(...values: unknown[]) {
    // eslint-disable-next-line prefer-rest-params -- Google tag reads Arguments commands, not array entries.
    if (values.length) (w.dataLayer ??= []).push(arguments);
  }
  enqueue(...args);
}
function disable() {
  enabled = false;
  previous = "";
  (window as AnalyticsWindow)["ga-disable-G-8BMP7ZDF6P"] = true;
}
function event(name: string, fields: Record<string,string>) {
  if (enabled && enabledHere()) tag("event", name, fields);
}
function view(path: string) {
  if (!enabledHere() || location.pathname !== path) return;
  (window as AnalyticsWindow)["ga-disable-G-8BMP7ZDF6P"] = false;
  enabled = true;
  if (!started) {
    started = true;
    tag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    tag("js", new Date());
    tag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
  }
  if (previous === path) return;
  let ref = previous ? location.origin + previous : "";
  if (!previous && document.referrer) {
    try { ref = new URL(document.referrer).origin; } catch { /* Invalid referrer. */ }
  }
  previous = path;
  const page = { page_location: location.origin + path, page_title: document.title, page_referrer: ref };
  tag("set", page);
  event("page_view", page);
}
function readChoice(): Choice {
  try {
    const value = localStorage.getItem(key);
    if (value === "yes" || value === "no") return value;
  } catch { /* The choice lasts until navigation if storage is blocked. */ }
  return "ask";
}
export default function SiteAnalytics() {
  const path = usePathname();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    function sync() {
      if (!enabledHere()) { disable(); setChoice(null); return; }
      const value = readChoice();
      if (value !== "yes") disable();
      setChoice(value);
    }
    function changed(e: StorageEvent) { if (!e.key || e.key === key) sync(); }
    const timer = window.setTimeout(sync, 0);
    window.addEventListener("storage", changed);
    return () => { clearTimeout(timer); window.removeEventListener("storage", changed); };
  }, [path]);
  useEffect(() => {
    if (!allowedPath(path) || choice !== "yes" || !enabledHere()) { disable(); return; }
    const frame = requestAnimationFrame(() => view(path));
    function clicked(e: MouseEvent) {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a || !a.href) return;
      const url = new URL(a.href);
      if (["youtu.be","www.youtube.com","youtube.com"].includes(url.hostname)) {
        const video = url.hostname === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v");
        if (video && /^[\w-]{11}$/.test(video)) event("video_click", { video_id: video });
      }
      const game = new Map([["https://ru.4game.com/s2s/lineage2_RedPlay","Main"],["https://4ga.me/3m0Ho3F","Essence"],["https://ru.4game.com/s2s/redplay_eva","Special Project"]]).get(url.origin + url.pathname);
      if (game) event("bonus_click", { game });
    }
    function bonus() { event("bonus_open", {}); }
    document.addEventListener("click", clicked, true);
    window.addEventListener("redplay:bonus-open", bonus);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", clicked, true);
      window.removeEventListener("redplay:bonus-open", bonus);
    };
  }, [path, choice]);
  function choose(value: "yes" | "no") {
    if (value === "no") {
      disable();
      for (const name of ["_ga","_ga_"+id.slice(2)]) {
        for (const domain of ["","; Domain=redplay.stream"]) document.cookie = name + "=; Max-Age=0; Path=/"+domain;
      }
    }
    try { localStorage.setItem(key, value); } catch { /* Storage unavailable. */ }
    setSettings(false);
    setChoice(value);
    if (value === "no" && started) location.reload();
  }
  if (!choice || !allowedPath(path)) return null;
  const position = choice==="ask" ? document.getElementById("consent-position") : null;
  const notice = <section className={position ? css.inlineNotice : css.notice} aria-label="Аналитика сайта">
    <p>Разрешить cookie Google Аналитики для статистики посещений RedPlay?</p>
    <div><button type="button" onClick={() => choose("no")}>Отказаться</button>
    <button type="button" onClick={() => choose("yes")}>Разрешить</button></div>
  </section>;
  return <div className={css.preferences}>
    <button type="button" onClick={() => setSettings(true)}>Настройки аналитики</button>
    {(choice === "ask" || settings) && (position ? createPortal(notice,position) : notice)}
  </div>;
}
