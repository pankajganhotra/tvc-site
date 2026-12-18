/** Owner status card (TVC-76): the `status` block the VM snapshot adds to tracker.json, in plain words. */
export type Status = {
  at: string;
  reelfarm: {
    reelsReady: number; reelsFailed: number; reelsInProgress: number;
    publishedByPlatform: Record<string, number>; queuedNext24h: number; aiPostsPerDay: number | null;
  } | null;
  company: {
    agentsRunning: number; agentsError: number; ticketsBlocked: number; ticketsInProgress: number; ticketsDoneToday: number;
    claude: { account: string | null; fiveHourPct: number; weekPct: number } | null;
  } | null;
  money: {
    revenueToDate: { amount: number } | null;
    gaps: { channel: string; platform: string; now: string; gap: string }[];
    paths: { name: string; status: string; blockedOn: string | null; note: string | null }[];
    ideas: string[];
  } | null;
};

const PLATFORM: Record<string, string> = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok" };
export const platformName = (p: string) => PLATFORM[p] ?? p;

export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** "7 on Instagram, 4 on YouTube", or "none yet". */
export function publishedLine(by: Record<string, number>) {
  const parts = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${n} on ${platformName(p)}`);
  return parts.length ? parts.join(", ") : "none yet";
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const PATH_STATE: Record<string, string> = { in_progress: "Moving", in_review: "In review", blocked: "Stuck", done: "Done", todo: "Not started", backlog: "Not started" };
export function pathState(p: { status: string; blockedOn: string | null }) {
  if (p.status === "blocked") return p.blockedOn === "OWNER" ? "Waiting on you" : `Stuck, waiting on ${p.blockedOn ?? "someone"}`;
  return PATH_STATE[p.status] ?? p.status;
}
