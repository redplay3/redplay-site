"use client";
import {useState} from "react";
import {Check, Link2} from "lucide-react";

export default function ShareIssue(){
  const [copied,setCopied]=useState(false);
  async function copy(){
    const url=location.origin+location.pathname;
    try{
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(()=>setCopied(false),2000);
    }catch{window.prompt("Ссылка на выпуск",url)}
  }
  return <button type="button" data-share="" aria-label={copied?"Скопировано":"Скопировать ссылку"} onClick={copy}>
    {copied?<Check size={18}/>:<Link2 size={18}/>}<span>{copied?"Скопировано":"Ссылка"}</span>
  </button>;
}
