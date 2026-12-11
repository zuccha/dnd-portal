import z from "zod";
import { chronicleDateSchema } from "~/models/other/chronicle-date";
import { createForm } from "~/utils/form";
import {
  createResourceFormDataPatch,
  createRelationEndpointUpdates,
  resourceFormDataSchema,
  resourceFormDataToResource,
  type ResourceFormOutput,
} from "../resource-form";
import type { ChronicleEntry } from "./chronicle-entry";

//------------------------------------------------------------------------------
// Chronicle Entry Form Data
//------------------------------------------------------------------------------

export const chronicleEntryFormDataSchema = resourceFormDataSchema.extend({
  date: chronicleDateSchema,
  subjects: z
    .array(
      z.object({
        id: z.uuid(),
        kind: z.enum(["deity", "faction", "npc", "pc", "place", "plane", "relic"]),
      }),
    )
    .default([]),
});

export type ChronicleEntryFormData = z.infer<typeof chronicleEntryFormDataSchema>;

//------------------------------------------------------------------------------
// Chronicle Entry Form Data To Resource
//------------------------------------------------------------------------------

export function chronicleEntryFormDataToResource(
  data: Partial<ChronicleEntryFormData>,
  lang: string,
): ResourceFormOutput<ChronicleEntry> {
  const { date, subjects, ...resourceData } = data;

  return {
    relations: createRelationEndpointUpdates("chronicle_entries_and_world_resources", subjects),
    resource: createResourceFormDataPatch({
      ...resourceFormDataToResource(resourceData, lang),
      date,
    }),
  };
}

//------------------------------------------------------------------------------
// Chronicle Entry Form
//------------------------------------------------------------------------------

export const chronicleEntryForm = createForm("chronicle_entry", chronicleEntryFormDataSchema.parse);
