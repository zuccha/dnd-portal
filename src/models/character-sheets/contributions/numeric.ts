import type { ComputedContribution, Statistic } from "../contribution";

//------------------------------------------------------------------------------
// Resolve Numeric Contributions
//------------------------------------------------------------------------------

export function resolveNumeric(
  contributions: ComputedContribution[],
  best: Statistic["best_value"],
  limits: Map<ComputedContribution, number>,
) {
  const additions: { entry: ComputedContribution; maximum: number | undefined; amount: number }[] =
    [];
  let base: { entry: ComputedContribution; value: number } | undefined;
  let override: ComputedContribution | undefined;
  const alternatives: { entry: ComputedContribution; value: number }[] = [];

  for (const entry of contributions) {
    if (entry.status !== "superseded" || entry.value === undefined) continue;
    const value = entry.value;
    switch (entry.operation) {
      case "set":
        base = { entry, value };
        break;
      case "alternative":
        alternatives.push({ entry, value });
        break;
      case "override":
        override = entry;
        break;
      case "add":
        additions.push({ amount: value, entry, maximum: limits.get(entry) });
        break;
    }
  }
  if (override) {
    for (const entry of contributions) {
      if (entry.status === "superseded") entry.status = "overridden";
    }
    override.status = "applied";
    return override.value;
  }

  for (const candidate of alternatives) {
    if (!base || (best === "min" ? candidate.value < base.value : candidate.value > base.value))
      base = candidate;
  }
  if (!base) {
    for (const { entry } of additions) {
      entry.status = "error";
      entry.error = "Missing base value";
    }
    return undefined;
  }
  base.entry.status = "applied";
  let value = base.value;
  for (const { amount, entry, maximum } of additions) {
    // A lower cap must not undo an earlier increase beyond that cap.
    const delta = maximum === undefined ? amount : Math.min(amount, Math.max(0, maximum - value));
    if (!Number.isFinite(value + delta)) {
      entry.error = "Non-finite result";
      entry.status = "error";
      continue;
    }
    entry.applied_amount = delta;
    entry.status = "applied";
    value += delta;
  }
  return value;
}
