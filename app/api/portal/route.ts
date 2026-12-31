import { NextRequest, NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const sessionKey = "rp-reader";
const actions = new Set(["me", "scores", "account", "profile", "comments", "poll"]);
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || !/^https?:\/\//.test(origin) || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host") ||
      req.headers.get("content-type") !== "application/json" ||
      Number(req.headers.get("content-length")) > 135000) return fail("Некорректный запрос",403);
  const body = await req.json().catch(() => null);
  if (!body || !actions.has(body.op) || !body.visitor) return fail("Проверьте данные");
  if (body.op === "comments" && body.payload && Object.hasOwn(body.payload, "body")) {
    const text = body.payload.body;
    if (typeof text !== "string" || !text.trim() || text.length > 1200)
      return fail("Напиши комментарий от 1 до 1200 символов.");
    body.payload.body = text.trim();
  }
  const client = createPublicClient();
  if (!client) return fail("Нет связи с базой",503);
  const {data,error} = await client.rpc(body.op==="poll" && body.payload?.id === "improve-v1" ? "rp_improvement_poll":"rp_reader_api", {
    ...(body.op==="poll" && body.payload?.id === "improve-v1" ? {}:{op:body.op}), visitor:body.visitor, token:req.cookies.get(sessionKey)?.value || null, payload:body.payload || {}
  });
  if (error) {
    if (error.message === "login") return fail("Сессия истекла. Войди снова, чтобы отправить комментарий.",401);
    if (error.message === "slow") return fail("Подожди 12 секунд перед следующим комментарием.",429);
    if (body.op === "account") return fail(error.code === "23505" ? "Ник занят" : "Проверь ник и пароль");
    return fail("Не удалось сохранить изменения. Обнови страницу и повтори попытку.");
  }
  const result = NextResponse.json(body.op === "account" ? {ok:true} : data, {
    headers: {"Cache-Control":"private, no-store"}
  });
  if (body.op === "account") {
    result.cookies.set(sessionKey, data.session || "", {
      httpOnly:true, secure:origin.startsWith("https:"), sameSite:"lax", path:"/",
      maxAge:data.session ? 2592000 : 0
    });
  }
  return result;
}

export async function GET() {
  try {
    const page = await fetch("https://www.youtube.com/@iRedP/live", {
      next: { revalidate: 180 }, signal:AbortSignal.timeout(6000)
    });
    const info = await page.text();
    const live = /"isLiveNow"\s*:\s*true/.test(info) && /"ownerProfileUrl"\s*:\s*"[^"]+\/@iRedP"/i.test(info);
    return NextResponse.json({ live }, { headers: { "Cache-Control":"public, s-maxage=180" } });
  } catch { return NextResponse.json({live:false}); }
}
