"use client";

import { useEffect, useState } from "react";


export const editions = ["Main", "Essence", "Special Project"] as const;
export type Edition = typeof editions[number];
type Snapshot = {
  groups: Record<Edition, {name: string; online: number | null}[]>;
  updatedAt: string;
};
export function useServerOnline(){
  const [data, setData] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load(){
      if (controller.signal.aborted) return;
      try {
        setBusy(true);
        const res = await fetch("/api/online", {signal:controller.signal});
        if (!res.ok) throw Error();
        const snapshot = await res.json();
        if (!snapshot.live || !editions.every(key=>Array.isArray(snapshot.groups?.[key]))) throw Error();
        setData(snapshot);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    const interval = setInterval(() => { if (!document.hidden) void load() }, 300000);
    return () => { clearInterval(interval); controller.abort() };
  }, [attempt]);

  return {data,failed,busy,retry};
}
