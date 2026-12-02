import { STATUSES } from "./schema";

export type Status = (typeof STATUSES)[number];
export type StatusGroup = "live" | "testing" | "development" | "archived";

/** Filter groups in display order (also the sort rank). */
export const GROUPS: { id: StatusGroup; label: string }[] = [
  { id: "live", label: "Live" },
  { id: "testing", label: "Testing" },
  { id: "development", label: "In development" },
  { id: "archived", label: "Archived" },
];

/** The one place a status becomes a label, a group and a colour. Nothing else spells a status out. */
export const STATUS_UI: Record<Status, { label: string; group: StatusGroup; hint: string; badge: string; dot: string }> = {
  idea: { label: "Idea", group: "development", hint: "Not started", badge: "border-dashed border-[var(--glass-line)] text-muted", dot: "bg-faint" },
  development: { label: "In development", group: "development", hint: "Being built", badge: "border-[var(--glass-line)] bg-surface-2 text-ink", dot: "bg-accent-text" },
  internal: { label: "Internal testing", group: "testing", hint: "Google Play internal track", badge: "border-[var(--glass-line)] bg-surface-2 text-ink", dot: "bg-muted" },
  closed: { label: "Closed testing", group: "testing", hint: "Google Play closed track", badge: "border-[var(--glass-line)] bg-surface-2 text-ink", dot: "bg-[var(--ok)]" },
  open: { label: "Open beta", group: "live", hint: "Public beta", badge: "border-transparent bg-[var(--pill-pos-bg)] text-[var(--ok)]", dot: "bg-[var(--ok)]" },
  production: { label: "Live", group: "live", hint: "Live on Google Play or web", badge: "border-transparent bg-[var(--pill-pos-bg)] text-[var(--ok)]", dot: "bg-[var(--ok)]" },
  suspended: { label: "Suspended", group: "archived", hint: "Paused by the store", badge: "border-transparent bg-[var(--pill-neg-bg)] text-[var(--bad)]", dot: "bg-[var(--bad)]" },
  archived: { label: "Archived", group: "archived", hint: "No longer maintained", badge: "border-[var(--glass-line)] text-faint", dot: "bg-faint" },
};

export function groupRank(status: Status): number {
  return GROUPS.findIndex((g) => g.id === STATUS_UI[status].group);
}
