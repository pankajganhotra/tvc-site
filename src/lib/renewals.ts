import { createHash } from "node:crypto";

// Demand test TVC-14. Tables live in Supabase schema `demand`; the anon key may only call the two RPCs below.
export const SUBS = ["0-5", "6-10", "11-20", "20+"] as const;
export const PAY = ["yes", "maybe", "no"] as const;
export const JOIN = ["yes", "no"] as const;

export type Utm = { source: string; medium: string; campaign: string };

export function utmFrom(get: (k: string) => unknown): Utm {
  const s = (k: string) => (typeof get(k) === "string" ? (get(k) as string).slice(0, 60) : "");
  return { source: s("utm_source"), medium: s("utm_medium"), campaign: s("utm_campaign") };
}

export async function rpc(fn: string, args: Record<string, unknown>): Promise<boolean> {
  const url = process.env.RENEWALS_SUPABASE_URL;
  const key = process.env.RENEWALS_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  return res.ok;
}

/** Unique visitor per day without cookies or stored IPs: salted hash of ip + user agent + day. */
export function visitorId(ip: string, ua: string, day: string): string {
  return createHash("sha256").update(`${process.env.RENEWALS_SALT ?? "tvc14"}|${ip}|${ua}|${day}`).digest("hex").slice(0, 32);
}

export const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python|node-fetch|vercel/i;
