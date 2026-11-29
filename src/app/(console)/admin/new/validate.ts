export const KINDS = { app: "Mobile app (Google Play)", game: "Mobile game (Google Play)", web: "Website or web app (Vercel)" } as const;
export type Kind = keyof typeof KINDS;

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The form is the only way in, so every field is checked here before anything reaches GitHub. */
export function validate(form: { name: string; tagline: string; kind: string; idea: string }, taken: string[]) {
  const name = form.name.trim();
  const slug = slugify(name);
  const errors: string[] = [];
  if (!/^[A-Z0-9][A-Za-z0-9]*( [A-Z0-9][A-Za-z0-9]*)*$/.test(name) || name.length > 30)
    errors.push("Name: 1–30 characters, Title Case, letters and digits only (e.g. Habit Tracker).");
  else if (taken.includes(slug)) errors.push(`An app called ${slug} already exists.`);
  const tagline = form.tagline.trim();
  if (!tagline || tagline.length > 80) errors.push("Tagline: required, up to 80 characters (it becomes the Play short description).");
  if (!Object.hasOwn(KINDS, form.kind)) errors.push("Pick what kind of product this is.");
  const idea = form.idea.trim();
  if (idea.length < 20 || idea.length > 4000) errors.push("Idea: 20–4000 characters, so the team knows what to build.");
  return { name, slug, errors };
}
