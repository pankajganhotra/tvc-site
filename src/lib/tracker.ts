/** Owner project tracker (TVC-58): groups the Paperclip snapshot into projects, in plain English. */
export type Issue = {
  identifier: string;
  title: string;
  status: string;
  assignee: string | null;
  blocked_on: string | null;
  blocked_action: string | null;
  last_comment: string | null;
  parent_identifier: string | null;
  issue_updated_at: string;
};

/** Listed in match order (first rule that fits wins); `rank` is the order shown on the page. */
export const GROUPS = [
  { key: "design", rank: 6, name: "Design and fonts", links: [], re: /\bfonts?\b|readable (fonts|type)/i },
  { key: "products", rank: 2, name: "Products and demand tests", links: [{ label: "Invoice tool", href: "https://invoice.thevibecoder.co.in" }], re: /demand test|saas|ideas?\b|invoice|pill|widget/i },
  { key: "freelance", rank: 0, name: "Freelance and Site Rescue", links: [{ label: "Portfolio", href: "https://www.thevibecoder.co.in/work" }], re: /freelance|outreach|proposal|site rescue|perfect ?homes|truelancer|plan week/i },
  { key: "templates", rank: 1, name: "App templates", links: [{ label: "Portfolio", href: "https://www.thevibecoder.co.in/work" }], re: /template|designer sign-off|hero|design bar|storyboard/i },
  { key: "reelfarm", rank: 4, name: "Reelfarm", links: [], re: /reelfarm|reels?\b|toon|thumbnail|clips?\b|profile art|channel/i },
  { key: "apps", rank: 3, name: "Apps (Kafila Run, Settle Up, Lifafa, PlateWise)", links: [{ label: "All apps", href: "/admin" }], re: /kafila|settle up|lifafa|platewise|openpace|admob|play\b|intro sites|closed testers|ui pass|products:/i },
  { key: "money", rank: 5, name: "Money", links: [], re: /money|revenue|analytics|monetiz/i },
] as const;
export const OTHER = { key: "other", rank: 9, name: "Everything else", links: [] as { label: string; href: string }[] };

/** Strips ticket numbers so headlines read as plain English. */
export const plain = (s: string) =>
  s.replace(/\bTVCA?-\d+\b[:,]?\s*/g, "").replace(/\(\s*(from|due)[^)]*\)/gi, "").replace(/^W\d+\s+/, "").replace(/\s{2,}/g, " ").trim();

export function groupOf(i: Pick<Issue, "title">) {
  return GROUPS.find((g) => g.re.test(i.title)) ?? OTHER;
}

export type Summary = {
  key: string; name: string; links: readonly { label: string; href: string }[];
  done: number; total: number;
  moving: Issue[]; blocked: Issue[]; inReview: Issue[]; updatedAt: string | null;
};

export function summarize(issues: Issue[]): Summary[] {
  const by = new Map<string, { g: { key: string; rank: number; name: string; links: readonly { label: string; href: string }[] }; items: Issue[] }>();
  for (const i of issues) {
    const g = groupOf(i);
    if (!by.has(g.key)) by.set(g.key, { g, items: [] });
    by.get(g.key)!.items.push(i);
  }
  return [...by.values()]
    .sort((a, b) => a.g.rank - b.g.rank)
    .map(({ g, items }) => ({
      key: g.key, name: g.name, links: g.links,
      done: items.filter((i) => i.status === "done").length, total: items.length,
      moving: items.filter((i) => i.status === "in_progress"),
      inReview: items.filter((i) => i.status === "in_review"),
      blocked: items.filter((i) => i.status === "blocked"),
      updatedAt: items.map((i) => i.issue_updated_at).sort().at(-1) ?? null,
    }));
}

/** Owner-blocked items with the one action needed, newest first. */
export const needsOwner = (issues: Issue[]) =>
  issues.filter((i) => i.status === "blocked" && i.blocked_on === "OWNER").sort((a, b) => b.issue_updated_at.localeCompare(a.issue_updated_at));

