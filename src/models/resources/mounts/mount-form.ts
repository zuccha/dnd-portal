import z from "zod";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  resourceFormDataSchema,
  resourceFormDataToResource,
} from "../resource-form";
import type { Mount } from "./mount";

//------------------------------------------------------------------------------
// Mount Form Data
//------------------------------------------------------------------------------

export const mountFormDataSchema = resourceFormDataSchema.extend({
  cargo: z.number().int().nonnegative().default(0),
  cost: z.number().int().nonnegative().default(0),
  creature_id: z.uuid().nullable().default(null),
});

export type MountFormData = z.infer<typeof mountFormDataSchema>;

//------------------------------------------------------------------------------
// Mount Form Data To Resource
//------------------------------------------------------------------------------

export function mountFormDataToResource(
  data: Partial<MountFormData>,
  lang: string,
): Partial<Mount> {
  return createResourceFormDataPatch({
    ...resourceFormDataToResource(data, lang),
    cargo: data.cargo,
    cost: data.cost,
    creature_id: data.creature_id,
  });
}

//------------------------------------------------------------------------------
// Mount Form
//------------------------------------------------------------------------------

export const mountForm = createForm("mount", mountFormDataSchema.parse);
