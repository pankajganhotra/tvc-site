import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import projectsJson from "@/content/projects.json";
import { projectFileSchema, sortProjects, type Project } from "./projects";

const p = (slug: string, status: Project["status"], group: Project["group"] = "app", order = 50, updatedAt = "2026-01-01"): Project => ({
  slug, name: slug, tagline: "", status, group, featured: false, screenshots: [], updatedAt, order, detailHref: "/",
});

test("projects.json passes the schema", () => {
  assert.doesNotThrow(() => projectFileSchema.parse(projectsJson));
});

test("schema rejects an unknown status, an unknown group and duplicate slugs", () => {
  assert.throws(() => projectFileSchema.parse([{ ...projectsJson[0], status: "shipped" }]));
  assert.throws(() => projectFileSchema.parse([{ ...projectsJson[0], group: "channel" }]));
  assert.throws(() => projectFileSchema.parse([projectsJson[0], projectsJson[0]]));
});

test("every cover and gallery image exists in public/", () => {
  for (const x of projectFileSchema.parse(projectsJson)) {
    for (const src of [x.cover, ...x.screenshots, ...x.gallery.map((g) => g.src)].filter(Boolean) as string[]) {
      assert.ok(fs.existsSync(path.join("public", src)), `${x.slug}: missing ${src}`);
    }
  }
});

test("sorts by tab, then status group, then order, then newest", () => {
  const out = sortProjects([
    p("a", "development"), p("b", "internal", "app", 50, "2026-01-01"), p("c", "internal", "app", 50, "2026-02-01"),
    p("d", "production"), p("e", "internal", "app", 1), p("f", "development", "product"), p("g", "production", "client"),
  ]);
  assert.deepEqual(out.map((x) => x.slug), ["f", "d", "e", "c", "b", "a", "g"]);
});
