/** Token usage for /admin (TVC-68): shapes the weekly summary the VM snapshot folds in from the TVC-60 endpoint. */
export type TokenRow = { total: number; usd: number; budget: number };
export type TokenAgent = TokenRow & { name: string };
export type TokenTicket = TokenRow & { identifier: string; title: string; open: boolean | null };
export type TokenSummary = {
  at: string | null;
  weekStart: string;
  agents: TokenAgent[];
  tickets: TokenTicket[];
  accounts: Record<string, { total: number; usd: number }>;
};

/** Share of the weekly budget used, as a whole percent; 0 when there is no budget. */
export const budgetPct = (r: Pick<TokenRow, "total" | "budget">) => (r.budget > 0 ? Math.round((r.total / r.budget) * 100) : 0);

/** 115,497,419 -> "115.5M" */
export function tokens(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return String(n);
}

export const usd = (n: number) => `$${n.toFixed(2)}`;

/** Paperclip warns at 80% and pauses non-urgent work at 100%. */
export const budgetTone = (pct: number): "ok" | "warn" | "bad" => (pct >= 100 ? "bad" : pct >= 80 ? "warn" : "ok");

/** Plain names for the Claude subscriptions; runs that predate account tagging show as "Not tagged". */
export const accountLabel = (k: string) => (k === "personal" ? "Personal subscription" : k === "team" ? "Team subscription" : k === "unknown" ? "Not tagged to a subscription" : k);
