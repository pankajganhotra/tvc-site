import assert from "node:assert/strict";
import { test } from "node:test";
import { accountLabel, budgetPct, budgetTone, tokens, usd } from "./tokens";

test("budgetPct rounds and guards a zero budget", () => {
  assert.equal(budgetPct({ total: 115497419, budget: 150000000 }), 77);
  assert.equal(budgetPct({ total: 5, budget: 0 }), 0);
});
test("tokens and usd format", () => {
  assert.equal(tokens(115497419), "115.5M");
  assert.equal(tokens(212000), "212K");
  assert.equal(tokens(900), "900");
  assert.equal(usd(26.417), "$26.42");
});
test("budgetTone follows the 80% warn and 100% pause rule", () => {
  assert.deepEqual([79, 80, 99, 100].map(budgetTone), ["ok", "warn", "warn", "bad"]);
});
test("accountLabel", () => assert.equal(accountLabel("unknown"), "Not tagged to a subscription"));
