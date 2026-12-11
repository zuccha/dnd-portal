import z from "zod";
import { relicTypeSchema } from "../../types/relic-type";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Relic
//------------------------------------------------------------------------------

export const relicSchema = resourceSchema.extend({
  equipment_id: z.uuid().nullable().default(null),
  kind: z.literal("relic"),
  type: relicTypeSchema,
});

//------------------------------------------------------------------------------
// Relic Type
//------------------------------------------------------------------------------

export type Relic = z.infer<typeof relicSchema>;

//------------------------------------------------------------------------------
// Default Relic
//------------------------------------------------------------------------------

export const defaultRelic: Relic = {
  ...defaultResource,
  equipment_id: null,
  kind: "relic",
  type: "artifact",
};

//------------------------------------------------------------------------------
// Relic Translation Fields
//------------------------------------------------------------------------------

export const relicTranslationFields: TranslationFields<Relic>[] = [...resourceTranslationFields];
