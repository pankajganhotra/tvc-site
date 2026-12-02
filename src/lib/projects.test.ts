import assert from "node:assert/strict";
import test from "node:test";
import projectsJson from "@/content/projects.json";
import { countByGroup, projectFileSchema, sortProjects, type Project } from "./projects";

const p = (slug: string, status: Project["status"], order = 50, updatedAt = "2026-01-01"): Project => ({
  slug, name: slug, tagline: "", status, kind: "app", featured: false, screenshots: [], links: [], updatedAt, order, detailHref: "/",
});

test("projects.json passes the schema", () => {
  assert.doesNotThrow(() => projectFileSchema.parse(projectsJson));
});

test("schema rejects an unknown status and duplicate slugs", () => {
  const ok = projectFileSchema.parse(projectsJson)[0];
  assert.throws(() => projectFileSchema.parse([{ ...projectsJson[0], status: "shipped" }]));
  assert.throws(() => projectFileSchema.parse([projectsJson[0], projectsJson[0]]));
  assert.ok(ok);
});

test("sorts by status group, then order, then newest", () => {
  const out = sortProjects([p("a", "development"), p("b", "internal", 50, "2026-01-01"), p("c", "internal", 50, "2026-02-01"), p("d", "production"), p("e", "internal", 1)]);
  assert.deepEqual(out.map((x) => x.slug), ["d", "e", "c", "b", "a"]);
});

test("counts by group", () => {
  const c = countByGroup([p("a", "internal"), p("b", "closed"), p("c", "development")]);
  assert.deepEqual(c, { all: 3, live: 0, testing: 2, development: 1, archived: 0 });
});
