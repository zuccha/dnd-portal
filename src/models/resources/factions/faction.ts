import z from "zod";
import { factionTypeSchema } from "../../types/faction-type";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Faction
//------------------------------------------------------------------------------

export const factionSchema = resourceSchema.extend({
  kind: z.literal("faction"),
  type: factionTypeSchema,
});

//------------------------------------------------------------------------------
// Faction Type
//------------------------------------------------------------------------------

export type Faction = z.infer<typeof factionSchema>;

//------------------------------------------------------------------------------
// Default Faction
//------------------------------------------------------------------------------

export const defaultFaction: Faction = {
  ...defaultResource,
  kind: "faction",
  type: "organization",
};

//------------------------------------------------------------------------------
// Faction Translation Fields
//------------------------------------------------------------------------------

export const factionTranslationFields: TranslationFields<Faction>[] = [
  ...resourceTranslationFields,
];
