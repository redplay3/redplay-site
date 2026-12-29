"use client";

import { useEffect, useState } from "react";

export default function Unlock() {
  const [message, setMessage] = useState("Открываем предпросмотр…");
  useEffect(() => {
    async function open() {
      const key = location.hash.slice(1);
      if (!/^[a-f0-9]{64}$/.test(key)) {
        setMessage("Откройте полную ссылку для предпросмотра.");
        return;
      }
      history.replaceState(history.state, "", location.pathname);
      const response = await fetch(location.pathname + "/access", {
        method: "POST", headers: { "x-solo-preview": key }, cache: "no-store",
      });
      if (response.ok) location.replace(location.pathname);
      else setMessage("Ссылка недействительна или срок её действия истёк.");
    }
    void open().catch(() => setMessage("Не удалось открыть страницу. Попробуйте перейти по ссылке ещё раз."));
  }, []);
  return <main style={{padding:"15vh 1rem", textAlign:"center"}} role="status">{message}</main>;
}
