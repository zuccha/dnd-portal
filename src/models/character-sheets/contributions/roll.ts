import type { ComputedContribution, ComputedStatistic } from "../contribution";

//------------------------------------------------------------------------------
// Roll Effects
//------------------------------------------------------------------------------

export function resolveRoll(
  entries: ComputedContribution[],
): Pick<ComputedStatistic, "advantage" | "dice"> {
  const dice: string[] = [];
  let advantage = false;
  let disadvantage = false;
  for (const entry of entries) {
    if (entry.status !== "superseded" && entry.status !== "applied") continue;
    switch (entry.operation) {
      case "advantage":
        advantage = true;
        break;
      case "disadvantage":
        disadvantage = true;
        break;
      case "add_dice":
        dice.push(`+ ${entry.formula}`);
        break;
      case "subtract_dice":
        dice.push(`- ${entry.formula}`);
        break;
      default:
        continue;
    }
    entry.status = "applied";
  }
  return {
    advantage: advantage === disadvantage ? undefined : advantage ? "advantage" : "disadvantage",
    dice: dice.join(" "),
  };
}
