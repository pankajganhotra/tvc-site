import { test } from "node:test";
import assert from "node:assert/strict";
import { pathState, publishedLine, rupees } from "./status";

test("published line is plain words, biggest first", () => {
  assert.equal(publishedLine({ youtube: 4, instagram: 7 }), "7 on Instagram, 4 on YouTube");
  assert.equal(publishedLine({}), "none yet");
});
test("rupees use Indian grouping", () => assert.equal(rupees(125000), "₹1,25,000"));
test("path state names who is holding it up", () => {
  assert.equal(pathState({ status: "blocked", blockedOn: "OWNER" }), "Waiting on you");
  assert.equal(pathState({ status: "blocked", blockedOn: "Builder" }), "Stuck, waiting on Builder");
  assert.equal(pathState({ status: "in_progress", blockedOn: null }), "Moving");
});
