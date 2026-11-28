const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value / 100);

/** All monetary totals use integer kopecks; intermediate products stay below MAX_SAFE_INTEGER. */
export function calculateShift(values) {
  const bounds = {
    revenue: 10_000_000,
    distance: 10_000,
    hours: 168,
    rent: 1_000_000,
    wear: 1_000,
    consumption: 100,
    fuelPrice: 1_000,
    commission: 100,
    tax: 100,
    other: 1_000_000,
  };
  for (const [key, max] of Object.entries(bounds)) {
    if (!Number.isFinite(values[key]) || values[key] < 0 || values[key] > max) {
      throw new RangeError(`Invalid ${key}`);
    }
    const precision = [
      "revenue",
      "rent",
      "wear",
      "fuelPrice",
      "other",
    ].includes(key)
      ? 100
      : 10;
    if (
      Math.abs(values[key] * precision - Math.round(values[key] * precision)) >
      0.000001
    ) {
      throw new RangeError(`Invalid precision for ${key}`);
    }
  }
  if (!["own", "rent"].includes(values.ownership))
    throw new RangeError("Invalid ownership");
  const revenue = Math.round(values.revenue * 100);
  const distanceTenths = Math.round(values.distance * 10);
  const fees = Math.round(
    (revenue * Math.round(values.commission * 10)) / 1000,
  );
  const tax = Math.round((revenue * Math.round(values.tax * 10)) / 1000);
  const fuel = Math.round(
    (distanceTenths *
      Math.round(values.consumption * 10) *
      Math.round(values.fuelPrice * 100)) /
      10000,
  );
  const car =
    values.ownership === "rent"
      ? Math.round(values.rent * 100)
      : Math.round((distanceTenths * Math.round(values.wear * 100)) / 10);
  const other = Math.round(values.other * 100) + tax;
  const costs = fees + fuel + car + other;
  const profit = revenue - costs;
  return {
    revenue,
    profit,
    fees,
    fuel,
    car,
    other,
    costs,
    hourly:
      values.hours > 0
        ? Math.round((profit * 10) / Math.round(values.hours * 10))
        : null,
    perKm:
      distanceTenths > 0 ? Math.round((profit * 10) / distanceTenths) : null,
  };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("#shift-calculator");
  const result = document.querySelector("#calc-result");
  const error = document.querySelector("#calc-error");
  const byId = (id) => document.getElementById(id);
  function update() {
    const ownership = form.elements.namedItem("ownership").value;
    const own = ownership === "own";
    byId("rent-field").hidden = own;
    byId("rent").disabled = own;
    byId("wear-field").hidden = !own;
    byId("wear").disabled = !own;
    if (!form.checkValidity()) {
      result.hidden = true;
      error.hidden = false;
      return;
    }
    const values = { ownership };
    for (const key of [
      "revenue",
      "distance",
      "hours",
      "rent",
      "wear",
      "consumption",
      "fuelPrice",
      "commission",
      "tax",
      "other",
    ]) {
      const value = form.elements.namedItem(key).valueAsNumber;
      // The inactive ownership field is not part of the calculation.
      values[key] =
        (key === "rent" && own) || (key === "wear" && !own)
          ? 0
          : Number.isFinite(value)
            ? value
            : 0;
    }
    try {
      const totals = calculateShift(values);
      byId("profit").textContent = money(totals.profit);
      byId("hourly").textContent =
        totals.hourly === null ? "—" : money(totals.hourly);
      byId("per-km").textContent =
        totals.perKm === null ? "—" : money(totals.perKm);
      byId("car-cost-label").textContent = own ? "Амортизация" : "Аренда";
      const denominator = Math.max(totals.revenue, totals.costs, 1);
      for (const key of ["profit", "fees", "fuel", "car", "other"]) {
        byId(`bar-${key}`).style.width =
          `${(Math.max(0, totals[key]) / denominator) * 100}%`;
        if (key !== "profit")
          byId(`cost-${key}`).textContent = money(totals[key]);
      }
      result.classList.toggle("is-loss", totals.profit < 0);
      error.hidden = true;
      result.hidden = false;
    } catch {
      result.hidden = true;
      error.hidden = false;
    }
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });
  update();
}
