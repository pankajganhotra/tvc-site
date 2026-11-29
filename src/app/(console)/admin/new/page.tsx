import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getApps } from "@/lib/registry";
import { Card } from "../ui";
import { KINDS, validate, type Kind } from "./validate";

export const metadata: Metadata = { title: "New app" };

async function createRequest(formData: FormData) {
  "use server";
  const form = {
    name: String(formData.get("name") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    kind: String(formData.get("kind") ?? ""),
    idea: String(formData.get("idea") ?? ""),
  };
  const { name, slug, errors } = validate(form, getApps().map((a) => a.slug));
  if (errors.length) redirect(`/admin/new?error=${encodeURIComponent(errors.join(" "))}`);

  const repo = process.env.TVC_CORE_REPO ?? "apps-infra";
  const token = process.env.TVC_CORE_TOKEN;
  if (!token) redirect(`/admin/new?error=${encodeURIComponent("The site has no TVC_CORE_TOKEN, so it can't file the request.")}`);
  const kind = form.kind as Kind;
  const body = [
    `**${name}** (\`${slug}\`): ${form.tagline.trim()}`,
    "",
    `Kind: ${KINDS[kind]}`,
    "",
    "## Idea",
    form.idea.trim(),
    "",
    "---",
    "Filed from App Studio. Paperclip picks this up and Forge follows the `tvc-new-app` playbook" +
      (kind === "web" ? " (website path: no Play steps)." : " (mobile path, including Google Play deployment). Creating the Play app needs the owner's OK."),
  ].join("\n");
  const res = await fetch(`https://api.github.com/repos/pankajganhotra/${repo}/issues`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
    body: JSON.stringify({ title: `New app: ${name}`, body, labels: ["new-app", `kind:${kind}`] }),
    cache: "no-store",
  });
  if (!res.ok) redirect(`/admin/new?error=${encodeURIComponent(`GitHub refused the request (${res.status}). Try again or file it in Paperclip.`)}`);
  const issue = (await res.json()) as { number: number };
  redirect(`/admin/new?created=${issue.number}`);
}

export default async function NewAppPage({ searchParams }: PageProps<"/admin/new">) {
  const q = await searchParams;
  const error = typeof q.error === "string" ? q.error : null;
  const created = typeof q.created === "string" && /^\d+$/.test(q.created) ? q.created : null;
  const repo = process.env.TVC_CORE_REPO ?? "apps-infra";
  const field =
    "mt-2 w-full rounded-xl border border-[var(--glass-line)] bg-bg/60 px-4 py-3 text-ink placeholder:text-faint focus:border-accent-text focus:outline-none";

  return (
    <>
      <p className="text-faint">
        <Link href="/admin" className="hover:text-ink">
          Apps
        </Link>{" "}
        / New app
      </p>
      <h1 className="mt-1 text-[32px] leading-10 font-semibold tracking-[-0.02em]">Start a new app</h1>
      <p className="mt-2 max-w-[60ch] text-muted">
        Describe it once. The team sets it up the same way as every TVC app: its own repo with CI, signing, Firebase, policy pages, and Google Play for
        mobile apps. You approve before anything goes public.
      </p>

      {created && (
        <div role="status" className="tile-accent mt-6 max-w-[720px] rounded-2xl p-5">
          <p className="font-semibold">Request filed.</p>
          <p className="mt-1 text-ink/80">
            It&rsquo;s{" "}
            <a href={`https://github.com/pankajganhotra/${repo}/issues/${created}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              issue #{created}
            </a>
            . Paperclip turns it into a task for Forge within about 10 minutes.
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-6 max-w-[720px] rounded-2xl border border-bad/40 bg-pill-neg p-4 text-bad">
          {error}
        </p>
      )}

      <Card title="The app" className="mt-6 max-w-[720px]">
        <form action={createRequest} className="grid gap-5">
          <label className="block">
            <span className="font-medium">Name</span>
            <input name="name" required maxLength={30} pattern="[A-Z0-9][A-Za-z0-9]*( [A-Z0-9][A-Za-z0-9]*)*" title="Title Case, letters and digits only, e.g. Habit Tracker" placeholder="Habit Tracker" autoComplete="off" className={field} />
            <span className="mt-1 block text-[13px] text-faint">Title Case. It becomes the Play title, and the repo name in kebab-case.</span>
          </label>
          <label className="block">
            <span className="font-medium">Tagline</span>
            <input name="tagline" required maxLength={80} placeholder="Tiny habits, every day" autoComplete="off" className={field} />
          </label>
          <fieldset>
            <legend className="font-medium">Kind</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {Object.entries(KINDS).map(([k, label], i) => (
                <label key={k} className="glass flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 has-[:checked]:border-accent-text has-[:checked]:bg-accent/15">
                  <input type="radio" name="kind" value={k} defaultChecked={i === 0} className="accent-[var(--accent)]" />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="font-medium">Idea</span>
            <textarea
              name="idea"
              required
              minLength={20}
              maxLength={4000}
              rows={6}
              placeholder="Who it's for, the core loop, what makes it worth installing, and how it might earn."
              className={field}
            />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn-glow inline-flex h-11 items-center rounded-full px-6 font-semibold">
              File the request
            </button>
            <span className="text-faint">Opens a GitHub issue labelled new-app.</span>
          </div>
        </form>
      </Card>
    </>
  );
}
