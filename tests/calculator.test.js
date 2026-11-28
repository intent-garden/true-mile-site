import test from "node:test";
import assert from "node:assert/strict";
import { calculateShift } from "../public/calculator.js";

const example = {
  revenue: 8000,
  distance: 250,
  hours: 10,
  ownership: "rent",
  rent: 2000,
  wear: 7,
  consumption: 10,
  fuelPrice: 65,
  commission: 20,
  tax: 4,
  other: 400,
};

test("rented car: reproduces the Android financial example exactly in kopecks", () => {
  assert.deepEqual(calculateShift(example), {
    revenue: 800000,
    profit: 205500,
    fees: 160000,
    fuel: 162500,
    car: 200000,
    other: 72000,
    costs: 594500,
    hourly: 20550,
    perKm: 822,
  });
});
test("owned car uses per-kilometre depreciation instead of rental", () => {
  const result = calculateShift({ ...example, ownership: "own" });
  assert.equal(result.car, 175000);
  assert.equal(result.profit, 230500);
});
test("zero distance and time have no misleading hourly or per-kilometre rate", () => {
  const result = calculateShift({ ...example, distance: 0, hours: 0 });
  assert.equal(result.fuel, 0);
  assert.equal(result.hourly, null);
  assert.equal(result.perKm, null);
});
test("losses stay negative rather than being clamped to zero", () => {
  assert.ok(calculateShift({ ...example, revenue: 1000 }).profit < 0);
});
test("rounds a half kopeck upwards and preserves decimal input", () => {
  assert.equal(
    calculateShift({ ...example, revenue: 0.01, commission: 50 }).fees,
    1,
  );
  assert.equal(calculateShift({ ...example, revenue: 123.45 }).revenue, 12345);
});
test("rejects invalid input including impossible percentages", () => {
  for (const values of [
    { hours: NaN },
    { distance: -1 },
    { commission: 101 },
    { fuelPrice: Infinity },
    { revenue: 1e20 },
    { ownership: "unknown" },
  ]) {
    assert.throws(() => calculateShift({ ...example, ...values }), RangeError);
  }
});
