import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

const expires = new Date("2027-01-05T20:00:00Z");
const digest = "6adf892bd364e34253f23f748f628a64cd197eeb117633744b04daed8ce8bec4";

export function POST(request: Request) {
  const token = request.headers.get("x-solo-preview") ?? "";
  const allowed = Date.now() < expires.getTime() && /^[a-f0-9]{64}$/.test(token)
    && createHash("sha256").update(token).digest("hex") === digest;
  const response = new NextResponse(null, {
    status: allowed ? 204 : 404,
    headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
  if (allowed) response.cookies.set("rp_solo_preview", token, {
    httpOnly: true, secure: true, sameSite: "lax", path: "/preview/solo-2027/view", expires,
  });
  return response;
}
