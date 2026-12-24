import { weaponSchema } from "~/models/resources/equipment/weapons/weapon";

//------------------------------------------------------------------------------
// Light Crossbow
//------------------------------------------------------------------------------

const lightCrossbow = weaponSchema.parse({
  id: "b2c31ea7-3174-49b1-8700-183f9ded0152",
  kind: "weapon",
  source_code: "PHB24",
  source_id: "14e87a9e-37d6-4589-b369-72416d093449",
  source_version: "dnd5_5",
  image_urls: [
    "https://gvgzmzuwbecnjeeuxtbw.supabase.co/storage/v1/object/public/resource-assets/images/weapons/light-crossbow.webp",
  ],
  visibility: "public",
  name: { en: "Light Crossbow", it: "Balestra Leggera" },
  page: { en: 215, it: 215 },
  attunement_notes: { en: null, it: null },
  cost: 2500,
  is_magic: false,
  modifier_ids: [],
  description: { en: "", it: "" },
  rarity: "common",
  required_attunement_slots: 0,
  variant_modifier_ids: [],
  weight: 2500,
  ammunition_ids: ["06653ae8-374a-4624-b7bc-2b3511e0a562"],
  damage: "1d8",
  damage_type: "e7f365c8-88e0-5f60-8b93-007a0a7c1208",
  damage_versatile: null,
  mastery_id: "f685c156-d0be-48e1-8d7e-80705e8901a5",
  is_melee: false,
  properties: ["ammunition", "two-handed", "loading"],
  range_long: 9600,
  range_short: 2400,
  is_ranged: true,
  type: "simple",
});

export default lightCrossbow;
