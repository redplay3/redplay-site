"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Send, Share2 } from "lucide-react";
type ShareProps = { title: string; canonicalUrl: string };
export { PageFeedback as ArticleViewCount } from "./page-feedback";

export function ArticleSharePanel({ title, canonicalUrl }: ShareProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(canonicalUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };
  const shareDiscord = async () => {
    window.open("https://discord.com/channels/@me", "_blank", "noopener,noreferrer");
    await copy();
  };
  const shareNative = async () => {
    const nativeShare = (navigator as Navigator & { share?: (data: ShareData) => Promise<void> }).share;
    if (nativeShare) {
      try { await nativeShare.call(navigator, { title, url: canonicalUrl }); } catch {}
    } else {
      await copy();
    }
  };

  return <section className="article-share-panel" aria-label="Поделиться публикацией">
    <div className="article-share-copy"><span>Поделиться материалом</span><strong>Полезный разбор? Отправь друзьям</strong><p>Сохрани ссылку или поделись публикацией там, где общается твоя группа.</p></div>
    <div className="article-share-actions">
      <a className="share-telegram" href={`https://t.me/share/url?url=${encodeURIComponent(canonicalUrl)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer"><Send size={17}/> Telegram</a>
      <button className="share-discord" type="button" onClick={shareDiscord}><MessageCircle size={17}/> Discord</button>
      <button type="button" onClick={copy}>{copied ? <Check size={17}/> : <Copy size={17}/>} {copied ? "Скопировано" : "Копировать"}</button>
      <button type="button" onClick={shareNative}><Share2 size={17}/> Ещё</button>
    </div>
  </section>;
}
