import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { evaluateConditions } from "./conditions";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Equipment Slot
//------------------------------------------------------------------------------

export const equipmentSlotSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/),
  name: i18nStringSchema.refine((names) => Object.values(names).some((name) => name?.trim())),
});
export type EquipmentSlot = z.infer<typeof equipmentSlotSchema>;

//------------------------------------------------------------------------------
// Equipment Slot Contribution
//------------------------------------------------------------------------------

export const equipmentSlotContributionSchema = z.discriminatedUnion("operation", [
  z.object({
    condition: z.string().optional(),
    operation: z.enum(["grant", "alter"]),
    target: z.literal("equipment_slots"),
    value: equipmentSlotSchema,
  }),
  z.object({
    condition: z.string().optional(),
    operation: z.literal("revoke"),
    target: z.literal("equipment_slots"),
    value: equipmentSlotSchema.shape.id,
  }),
]);
export type EquipmentSlotContribution = z.infer<typeof equipmentSlotContributionSchema>;

//------------------------------------------------------------------------------
// Standard Equipment Slots
//------------------------------------------------------------------------------

export const standardEquipmentSlots: EquipmentSlot[] = [
  { id: "head", name: { en: "Head", it: "Testa" } },
  { id: "neck", name: { en: "Neck", it: "Collo" } },
  { id: "torso", name: { en: "Torso", it: "Torso" } },
  { id: "back", name: { en: "Back", it: "Schiena" } },
  { id: "arms", name: { en: "Arms", it: "Braccia" } },
  { id: "hands", name: { en: "Hands", it: "Mani" } },
  { id: "main_hand", name: { en: "Main Hand", it: "Mano Principale" } },
  { id: "off_hand", name: { en: "Off Hand", it: "Mano Secondaria" } },
  { id: "fingers", name: { en: "Fingers", it: "Dita" } },
  { id: "waist", name: { en: "Waist", it: "Vita" } },
  { id: "legs", name: { en: "Legs", it: "Gambe" } },
  { id: "feet", name: { en: "Feet", it: "Piedi" } },
  { id: "other", name: { en: "Other", it: "Altro" } },
];

//------------------------------------------------------------------------------
// Compute Equipment Slots
//------------------------------------------------------------------------------

export function computeEquipmentSlots(
  entries: (EquipmentSlotContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
) {
  const contributions = evaluateConditions(entries, values);
  const slots = new Map<string, EquipmentSlot>();
  for (const entry of contributions) {
    if (entry.status !== "applied") continue;
    if (entry.operation === "revoke") slots.delete(entry.value);
    else if (entry.operation === "grant" || slots.has(entry.value.id))
      slots.set(entry.value.id, entry.value);
  }
  return { contributions, slots: [...slots.values()] };
}
