import z from "zod";
import {
  type TranslationFields,
  defaultResource,
  resourceSchema,
  resourceTranslationFields,
} from "../resource";

//------------------------------------------------------------------------------
// Campaign Session
//------------------------------------------------------------------------------

export const campaignSessionSchema = resourceSchema.extend({
  kind: z.literal("campaign_session"),
  number: z.number().int().default(1),
  played_at: z.iso.date().nullable().default(null),
});

//------------------------------------------------------------------------------
// Campaign Session Type
//------------------------------------------------------------------------------

export type CampaignSession = z.infer<typeof campaignSessionSchema>;

//------------------------------------------------------------------------------
// Default Campaign Session
//------------------------------------------------------------------------------

export const defaultCampaignSession: CampaignSession = {
  ...defaultResource,
  kind: "campaign_session",
  number: 1,
  played_at: null,
};

//------------------------------------------------------------------------------
// Campaign Session Translation Fields
//------------------------------------------------------------------------------

export const campaignSessionTranslationFields: TranslationFields<CampaignSession>[] = [
  ...resourceTranslationFields,
];
