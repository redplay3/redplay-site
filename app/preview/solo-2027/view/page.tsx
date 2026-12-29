import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "@/lib/supabase/config";
import SoloTemplate from "@/components/solo-2027/template";
import Unlock from "./unlock";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Предпросмотр | RedPlay" },
  description: null, keywords: null, alternates: null, openGraph: null, twitter: null,
  robots: { index: false, follow: false, nocache: true, noarchive: true },
  referrer: "no-referrer",
};

export default async function Preview() {
  const token = (await cookies()).get("rp_solo_preview")?.value ?? "";
  const config = getSupabaseConfig();
  if (!config || !/^[a-f0-9]{64}$/.test(token)) return <Unlock/>;
  const response = await fetch(new URL("/functions/v1/solo-draft-preview", config.url), {
    method: "POST", headers: { "x-solo-preview": token, apikey: config.key },
    cache: "no-store", redirect: "error",
  });
  if (!response.ok) return <Unlock/>;
  const article = await response.json();
  return <SoloTemplate article={article} current="/preview/solo-2027/view"/>;
}
