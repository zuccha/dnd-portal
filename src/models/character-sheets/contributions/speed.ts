import { z } from "zod";
import { speedExemptions } from "../statistics/definitions";
import { evaluateConditions, type RegisterTarget } from "./conditions";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Speed Exemption Contribution
//------------------------------------------------------------------------------

export const speedExemptionSchema = z.object({
  condition: z.string().optional(),
  operation: z.enum(["grant", "revoke"]),
  target: z.enum(Object.keys(speedExemptions) as (keyof typeof speedExemptions)[]),
});

export type SpeedExemption = z.infer<typeof speedExemptionSchema>;

//------------------------------------------------------------------------------
// Speed Exemption Target
//------------------------------------------------------------------------------

export function isSpeedExemption(target: string): target is keyof typeof speedExemptions {
  return Object.hasOwn(speedExemptions, target);
}

//------------------------------------------------------------------------------
// Speed Exemption Contribution Guard
//------------------------------------------------------------------------------

export function isSpeedExemptionEntry<T extends { target: string }>(
  entry: T,
): entry is Extract<T, SpeedExemption> {
  return isSpeedExemption(entry.target);
}

//------------------------------------------------------------------------------
// Register Speed Exemptions
//------------------------------------------------------------------------------

export function registerSpeedExemptions(
  entries: (SpeedExemption & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
  register: RegisterTarget,
) {
  function flag(target: SpeedExemption["target"]) {
    const variable = speedExemptions[target];
    const items = entries.filter((entry) => entry.target === target);
    const result = {
      contributions: [] as ReturnType<typeof evaluateConditions<(typeof items)[number]>>,
      value: false,
    };
    register(
      variable,
      items.flatMap((entry) => (entry.condition ? [entry.condition] : [])),
      () => {
        result.contributions = evaluateConditions(items, values);
        result.value =
          result.contributions.filter((entry) => entry.status === "applied").at(-1)?.operation ===
          "grant";
        values[variable] = result.value;
      },
    );
    return result;
  }
  return {
    "speed.ignore_armor_penalty": flag("speed.ignore_armor_penalty"),
    "speed.ignore_encumbrance_penalty": flag("speed.ignore_encumbrance_penalty"),
  };
}
