import assert from "node:assert/strict";
import test from "node:test";
import { GROUPS, STATUS_UI, groupRank } from "./project-status";
import { STATUSES } from "./schema";

test("every registry status has a label, group and style", () => {
  for (const s of STATUSES) {
    const ui = STATUS_UI[s];
    assert.ok(ui, s);
    assert.ok(ui.label && ui.badge && ui.dot, s);
    assert.ok(GROUPS.some((g) => g.id === ui.group), s);
  }
  assert.equal(Object.keys(STATUS_UI).length, STATUSES.length);
});

test("live ranks before testing before development before archived", () => {
  assert.ok(groupRank("production") < groupRank("internal"));
  assert.ok(groupRank("internal") < groupRank("development"));
  assert.ok(groupRank("development") < groupRank("archived"));
});
