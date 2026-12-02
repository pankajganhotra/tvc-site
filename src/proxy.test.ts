import assert from "node:assert/strict";
import test from "node:test";
import { rewriteTarget } from "./proxy";

test("work.thevibecoder.co.in / serves the portfolio", () => {
  assert.equal(rewriteTarget("work.thevibecoder.co.in", "/"), "/work");
  assert.equal(rewriteTarget("work.thevibecoder.co.in:443", "/"), "/work");
});

test("work subdomain never becomes an app slug", () => {
  assert.equal(rewriteTarget("work.thevibecoder.co.in", "/work"), null);
  assert.equal(rewriteTarget("work.thevibecoder.co.in", "/privacy"), null);
});

test("app subdomains still rewrite, www does not", () => {
  assert.equal(rewriteTarget("platewise.thevibecoder.co.in", "/"), "/apps/platewise");
  assert.equal(rewriteTarget("platewise.thevibecoder.co.in", "/privacy"), "/apps/platewise/privacy");
  assert.equal(rewriteTarget("www.thevibecoder.co.in", "/"), null);
  assert.equal(rewriteTarget("example.com", "/"), null);
});
