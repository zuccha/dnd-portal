import { z } from "zod";

//------------------------------------------------------------------------------
// Character Sheet
//------------------------------------------------------------------------------

export const characterSheetSchema = z.object({});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;
