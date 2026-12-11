import { NextResponse, type NextRequest } from "next/server";
import { BOT, rpc, utmFrom, visitorId } from "@/lib/renewals";

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const u = utmFrom((k) => body[k]);
  await rpc("renewals_visit", {
    p_visitor: visitorId(ip, ua, new Date().toISOString().slice(0, 10)),
    p_source: u.source, p_medium: u.medium, p_campaign: u.campaign,
  });
  return new NextResponse(null, { status: 204 });
}
