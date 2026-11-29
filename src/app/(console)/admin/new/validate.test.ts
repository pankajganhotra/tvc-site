import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify, validate } from "./validate";

const ok = { name: "Habit Tracker", tagline: "Tiny habits, every day", kind: "app", idea: "Track one tiny habit a day with streaks." };

test("a good request passes and gets a kebab slug", () => {
  const r = validate(ok, ["platewise"]);
  assert.deepEqual(r.errors, []);
  assert.equal(r.slug, "habit-tracker");
});

test("rejects names that are not Title Case or too long", () => {
  assert.equal(validate({ ...ok, name: "habit tracker" }, []).errors.length, 1);
  assert.equal(validate({ ...ok, name: "A".repeat(31) }, []).errors.length, 1);
  assert.equal(validate({ ...ok, name: "Hack<script>" }, []).errors.length, 1);
});

test("rejects an existing slug, an unknown kind and a short idea", () => {
  assert.match(validate({ ...ok, name: "Plate Wise" }, ["plate-wise"]).errors[0], /already exists/);
  assert.equal(validate({ ...ok, kind: "toString" }, []).errors.length, 1);
  assert.equal(validate({ ...ok, idea: "too short" }, []).errors.length, 1);
});

test("slugify", () => assert.equal(slugify("KYC Track 2"), "kyc-track-2"));
