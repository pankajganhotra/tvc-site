import assert from "node:assert/strict";
import { test } from "node:test";
import { groupOf, needsOwner, plain, summarize, type Issue } from "./tracker";

const mk = (o: Partial<Issue>): Issue => ({ identifier: "TVC-1", title: "x", status: "done", assignee: null, blocked_on: null, blocked_action: null, last_comment: null, parent_identifier: null, issue_updated_at: "2026-12-16T00:00:00Z", ...o });

test("groups by title keywords", () => {
  assert.equal(groupOf({ title: "Template 2: food ordering" }).key, "templates");
  assert.equal(groupOf({ title: "Reelfarm: fix every thumbnail" }).key, "reelfarm");
  assert.equal(groupOf({ title: "Site Rescue #1: perfecthomes.co.in" }).key, "freelance");
  assert.equal(groupOf({ title: "Something odd" }).key, "other");
});
test("plain strips ticket numbers", () => assert.equal(plain("TVC-39 spike: notch-pill (due 2026-12-17)"), "spike: notch-pill"));
test("summarize counts and needsOwner", () => {
  const list = [mk({ title: "Template 1", status: "done" }), mk({ identifier: "TVC-2", title: "Template 2", status: "blocked", blocked_on: "OWNER" }), mk({ identifier: "TVC-3", title: "Template 3", status: "blocked", blocked_on: "Builder" })];
  const s = summarize(list);
  assert.equal(s[0].done, 1); assert.equal(s[0].total, 3); assert.equal(s[0].blocked.length, 2);
  assert.deepEqual(needsOwner(list).map((i) => i.identifier), ["TVC-2"]);
});
