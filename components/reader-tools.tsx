"use client";

import {useEffect, useState, type ReactNode} from "react";
import {createPortal} from "react-dom";

// The magazine replaces chapter markup on a chapter/history change.
// Reattach the original interactive React blocks to the current chapter.
export default function ReaderTools({children}:{children:ReactNode}){
  const [target,setTarget]=useState<Element|null>(null);
  useEffect(()=>{
    const sync=()=>setTarget(document.getElementById("reader-tools"));
    sync();
    window.addEventListener("rp:tools",sync);
    return ()=>window.removeEventListener("rp:tools",sync);
  },[]);
  return target?createPortal(children,target):null;
}
