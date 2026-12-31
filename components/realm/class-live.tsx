"use client";
import { useState, useEffect } from "react";
import type { Bridge, Entry, Video, Store, Profile } from "@/lib/realm/model";
import { Spectral } from "./spectral";
import { Warg } from "./warg";
import { Samurai } from "./samurai";
import { Tools } from "./tools";
function prefs(): Profile {
  try {
    return (
      JSON.parse(localStorage.getItem("redplay:portal:guest") || "{}")
        .prefs || { edition: 0, hero: "", server: "" }
    );
  } catch {
    return { edition: 0, hero: "", server: "" };
  }
}
export default function Guide({
  items,
  id,
}: {
  items: Entry[];
  id: "warg" | "samurai" | "spectral-master";
}) {
  const path = "/lineage-2/classes/main/" + id;
  const storage = "redplay:" + id + ":workshop:v1";
  const title =
    id === "spectral-master"
      ? "Владыка Теней Веньо"
      : id === "warg"
        ? "Варг"
        : "Самурай";
  const Card =
    id === "spectral-master" ? Spectral : id === "warg" ? Warg : Samurai;
  const [profile, setProfile] = useState<Profile>({
    edition: 0,
    hero: "",
    server: "",
  });
  const [videos, setVideos] = useState<Video[]>([]);
  const [failed, fail] = useState(false);
  const [tools, open] = useState(false);
  const [store, update] = useState<Store>();
  const [problem, message] = useState("");
  useEffect(() => {
    const read = () => {
      open(new URLSearchParams(location.search).get("view") === "tools");
      setProfile(prefs());
      try {
        const data = JSON.parse(localStorage.getItem(storage) || "{}");
        update({
          gear: Array.isArray(data?.gear) ? data.gear : [],
          runs: Array.isArray(data?.runs) ? data.runs : [],
        });
      } catch {
        message("Браузер не разрешил доступ к сохранённым сборкам.");
      }
    };
    const task = requestAnimationFrame(read);
    window.addEventListener("storage", read);
    const ctrl = new AbortController();
    fetch("/api/youtube", { signal: ctrl.signal })
      .then((r) => r.json())
      .then((r) => {
        if (Array.isArray(r.items)) setVideos(r.items);
        else fail(true);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail(true);
      });
    const select = (e: MouseEvent) => {
      if (
        !(e.target instanceof Element) ||
        !e.target.closest("[data-choose-class]")
      )
        return;
      document.getElementById("mine")?.click();
      const f = document.querySelector<HTMLFormElement>("#settingsForm");
      if (!f) return;
      const radio = f.querySelector<HTMLInputElement>(
        'input[name=edition][value="1"]',
      );
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event("change", { bubbles: true }));
      }
      const input = f.querySelector<HTMLInputElement>("[name=hero]");
      if (input) input.value = title;
      f.querySelector<HTMLInputElement>("[name=server]")?.focus();
      f.closest("dialog")?.addEventListener(
        "close",
        () => setProfile(prefs()),
        { once: true },
      );
    };
    const reveal = () => {
      if (!["#media", "#articles"].includes(location.hash)) return;
      const group = document.querySelector<HTMLDetailsElement>(".class-library");
      if (group) group.open = true;
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", select);
    return () => {
      window.removeEventListener("hashchange", reveal);
      cancelAnimationFrame(task);
      window.removeEventListener("storage", read);
      ctrl.abort();
      document.removeEventListener("click", select);
    };
  }, [storage, title]);
  const me: Bridge = {
    profile,
    registered: false,
    videos,
    failed,
    ready: !!store,
    claimed: [],
    store: store || {},
    put: (changes) => {
      const next = { ...store, ...changes };
      try {
        localStorage.setItem(storage, JSON.stringify(next));
        update(next);
        message("");
      } catch {
        message(
          "Не удалось сохранить на этом устройстве. Проверь доступ к хранилищу браузера.",
        );
      }
    },
  };
  return (
    <>
      {problem && <p role="alert">{problem}</p>}
      {tools ? (
        <>
          <a className="r-crumb" href={path + "#equipment"}>
            ← {title} в Lineage 2 Main
          </a>
          <h1>Сборки и замеры фарма</h1>
          <Tools e={1} id={id} me={me} />
        </>
      ) : (
        <Card items={items} me={me} loading="" all={videos} />
      )}
    </>
  );
}
