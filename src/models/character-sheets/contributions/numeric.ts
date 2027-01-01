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
  let finalCandidate: { entry: ComputedContribution; value: number } | undefined;
  const better = (candidate: number, current: number) =>
    best === "min" ? candidate < current : candidate > current;

  for (const entry of contributions) {
    if (entry.status !== "superseded" || entry.value === undefined) continue;
    const value = entry.value;
    switch (entry.operation) {
      case "set_base":
        base = { entry, value };
        break;
      case "set_base_if_better":
        alternatives.push({ entry, value });
        break;
      case "set_final_if_better":
        if (!finalCandidate || better(value, finalCandidate.value))
          finalCandidate = { entry, value };
        break;
      case "set_final":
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
    if (!base || better(candidate.value, base.value)) base = candidate;
  }
  if (!base) {
    for (const { entry } of additions) {
      entry.status = "error";
      entry.error = "Missing base value";
    }
    if (finalCandidate) finalCandidate.entry.status = "applied";
    return finalCandidate?.value;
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
  if (finalCandidate && better(finalCandidate.value, value)) {
    base.entry.status = "superseded";
    for (const { entry } of additions) {
      if (entry.status === "applied") entry.status = "overridden";
    }
    finalCandidate.entry.status = "applied";
    return finalCandidate.value;
  }
  return value;
}
