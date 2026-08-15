import { test } from "node:test";
import assert from "node:assert/strict";
import { convert, defaultUnitsFor, CATEGORY_UNITS } from "./convert.ts";

function approxEqual(a: number, b: number, epsilon = 1e-6): boolean {
  return Math.abs(a - b) < epsilon;
}

test("convert returns the input unchanged when from === to, for every category", () => {
  for (const category of Object.keys(CATEGORY_UNITS) as (keyof typeof CATEGORY_UNITS)[]) {
    const unit = CATEGORY_UNITS[category][0].id;
    assert.equal(convert(42, unit, unit, category), 42);
  }
});

test("weight: known conversions", () => {
  assert.ok(approxEqual(convert(1, "kg", "g", "weight"), 1000));
  assert.ok(approxEqual(convert(1000, "g", "kg", "weight"), 1));
  assert.ok(approxEqual(convert(1, "lb", "oz", "weight"), 16, 0.01));
});

test("length: known conversions", () => {
  assert.ok(approxEqual(convert(1, "km", "m", "length"), 1000));
  assert.ok(approxEqual(convert(1, "in", "cm", "length"), 2.54));
  assert.ok(approxEqual(convert(1, "mi", "km", "length"), 1.609344));
});

test("volume: known conversions", () => {
  assert.ok(approxEqual(convert(1, "l", "ml", "volume"), 1000));
  assert.ok(approxEqual(convert(1, "gal", "l", "volume"), 3.785412));
});

test("temperature: freezing and boiling points of water", () => {
  assert.ok(approxEqual(convert(0, "c", "f", "temperature"), 32));
  assert.ok(approxEqual(convert(100, "c", "f", "temperature"), 212));
  assert.ok(approxEqual(convert(0, "c", "k", "temperature"), 273.15));
  assert.ok(approxEqual(convert(32, "f", "c", "temperature"), 0));
});

test("temperature: round-trips back to the original value", () => {
  const start = -40; // the one point where C and F agree, good edge case
  const toF = convert(start, "c", "f", "temperature");
  assert.ok(approxEqual(toF, -40));
  const back = convert(toF, "f", "c", "temperature");
  assert.ok(approxEqual(back, start));
});

test("round-trip conversion (a -> b -> a) recovers the original value for every category", () => {
  const cases: { category: "weight" | "length" | "volume"; from: string; to: string; value: number }[] = [
    { category: "weight", from: "kg", to: "lb", value: 70 },
    { category: "length", from: "m", to: "ft", value: 12.5 },
    { category: "volume", from: "l", to: "gal", value: 3 },
  ];
  for (const { category, from, to, value } of cases) {
    const forward = convert(value, from, to, category);
    const back = convert(forward, to, from, category);
    assert.ok(approxEqual(back, value, 1e-9), `${category} ${from}->${to}->${from} should round-trip`);
  }
});

test("defaultUnitsFor picks two distinct units that exist in the category", () => {
  for (const category of Object.keys(CATEGORY_UNITS) as (keyof typeof CATEGORY_UNITS)[]) {
    const { from, to } = defaultUnitsFor(category);
    assert.notEqual(from, to);
    const ids = CATEGORY_UNITS[category].map((u) => u.id);
    assert.ok(ids.includes(from));
    assert.ok(ids.includes(to));
  }
});
