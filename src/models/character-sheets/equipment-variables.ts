import type { collectArmor } from "./sources/armor";

//------------------------------------------------------------------------------
// Equipment References
//------------------------------------------------------------------------------

export const equipmentReferences = {
  "@holding_shield": "boolean",
  "@wearing_armor": "boolean",
  "@wearing_heavy_armor": "boolean",
  "@wearing_light_armor": "boolean",
  "@wearing_medium_armor": "boolean",
} as const;

//------------------------------------------------------------------------------
// Equipment Variable Labels
//------------------------------------------------------------------------------

export const equipmentLabels = {
  "@holding_shield": { en: "Holding a shield", it: "Impugna uno scudo" },
  "@wearing_armor": { en: "Wearing armor", it: "Indossa un'armatura" },
  "@wearing_heavy_armor": { en: "Wearing heavy armor", it: "Indossa un'armatura pesante" },
  "@wearing_light_armor": { en: "Wearing light armor", it: "Indossa un'armatura leggera" },
  "@wearing_medium_armor": { en: "Wearing medium armor", it: "Indossa un'armatura media" },
} satisfies Record<keyof typeof equipmentReferences, { en: string; it: string }>;

//------------------------------------------------------------------------------
// Equipment Values
//------------------------------------------------------------------------------

export function equipmentValues(
  { shields, worn }: ReturnType<typeof collectArmor> = { shields: [], worn: [] },
) {
  return {
    "@holding_shield": shields.length > 0,
    "@wearing_armor": worn.length > 0,
    "@wearing_heavy_armor": worn.some((item) => item.type === "heavy"),
    "@wearing_light_armor": worn.some((item) => item.type === "light"),
    "@wearing_medium_armor": worn.some((item) => item.type === "medium"),
  } satisfies Record<keyof typeof equipmentReferences, boolean>;
}
