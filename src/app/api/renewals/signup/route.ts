import { NextResponse, type NextRequest } from "next/server";
import { JOIN, PAY, rpc, SUBS, utmFrom } from "@/lib/renewals";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const email = String(b.email ?? "").trim();
  const country = String(b.country ?? "").trim();
  const ok =
    EMAIL.test(email) && email.length <= 254 && country.length > 0 && country.length <= 80 &&
    (SUBS as readonly string[]).includes(String(b.subs)) &&
    (PAY as readonly string[]).includes(String(b.pay)) &&
    (JOIN as readonly string[]).includes(String(b.join));
  if (!ok) return NextResponse.json({ error: "Please fill in every field with a valid email." }, { status: 400 });
  const u = utmFrom((k) => b[k]);
  const saved = await rpc("renewals_signup", {
    p_email: email, p_country: country, p_subs: b.subs, p_pay: b.pay, p_join: b.join,
    p_source: u.source, p_medium: u.medium, p_campaign: u.campaign,
  });
  if (!saved) return NextResponse.json({ error: "Could not save right now. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
