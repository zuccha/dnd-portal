import z from "zod";
import { resourceVisibilitySchema } from "../types/resource-visibility";
import type { RelationEndpointUpdate, RelationGroup } from "../catalogue/resource-relations";
import type { Resource } from "./resource";

//------------------------------------------------------------------------------
// Resource Form Output
//------------------------------------------------------------------------------

export type ResourceFormOutput<R extends Resource> = {
  relations: RelationEndpointUpdate[];
  resource: Partial<R>;
};

//------------------------------------------------------------------------------
// Parsed Resource Form Output
//------------------------------------------------------------------------------

export type ParsedResourceFormOutput<R extends Resource> = Partial<R> | ResourceFormOutput<R>;

//------------------------------------------------------------------------------
// Create Relation Endpoint Updates
//------------------------------------------------------------------------------

export function createRelationEndpointUpdates(
  group: RelationGroup,
  related: RelationEndpointUpdate["related"] | undefined,
): RelationEndpointUpdate[] {
  return related === undefined ? [] : [{ group, related }];
}

//------------------------------------------------------------------------------
// Create Id Relation Endpoint Updates
//------------------------------------------------------------------------------

export function createIdRelationEndpointUpdates(
  group: RelationGroup,
  relatedIds: readonly string[] | undefined,
): RelationEndpointUpdate[] {
  return createRelationEndpointUpdates(
    group,
    relatedIds?.map((id) => ({ id })),
  );
}

//------------------------------------------------------------------------------
// Split Resource Form Output
//------------------------------------------------------------------------------

export function splitResourceFormOutput<R extends Resource>(
  output: ParsedResourceFormOutput<R>,
): ResourceFormOutput<R> {
  return "resource" in output
    ? { resource: output.resource, relations: output.relations }
    : { resource: output, relations: [] };
}

//------------------------------------------------------------------------------
// Resource Form Data
//------------------------------------------------------------------------------

export const resourceFormDataSchema = z.object({
  description: z.string().default(""),
  display_name: z.string().default(""),
  image_urls: z.array(z.string()).default([]),
  is_abstract: z.boolean().default(false),
  name: z.string().default(""),
  page: z.number().default(0),
  parent_id: z.uuid().nullable().default(null),
  visibility: resourceVisibilitySchema.default("public"),
});

export type ResourceFormData = z.infer<typeof resourceFormDataSchema>;

//------------------------------------------------------------------------------
// Resource Form Data Patch
//------------------------------------------------------------------------------

export type ResourceFormDataPatch = Partial<
  Pick<
    Resource,
    | "description"
    | "display_name"
    | "image_urls"
    | "is_abstract"
    | "name"
    | "page"
    | "parent_id"
    | "visibility"
  >
>;

//------------------------------------------------------------------------------
// Create Resource Form Data Patch
//------------------------------------------------------------------------------

export function createResourceFormDataPatch<P extends object>(patch: P): Partial<P> {
  return Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  ) as Partial<P>;
}

//------------------------------------------------------------------------------
// Create Resource Form Data I18n Value
//------------------------------------------------------------------------------

export function createResourceFormDataI18nValue<T extends number | string>(
  value: T | null | undefined,
  lang: string,
): Record<string, T | null> | undefined {
  return value === undefined ? undefined : { [lang]: value };
}

//------------------------------------------------------------------------------
// Resource Form Data To Resource
//------------------------------------------------------------------------------

export function resourceFormDataToResource(
  data: Partial<ResourceFormData>,
  lang: string,
): ResourceFormDataPatch {
  return createResourceFormDataPatch({
    description: createResourceFormDataI18nValue(data.description, lang),
    display_name: createResourceFormDataI18nValue(data.display_name, lang),
    image_urls: data.image_urls?.map((url) => url.trim()).filter(Boolean),
    is_abstract: data.is_abstract,
    name: createResourceFormDataI18nValue(data.name, lang),
    page:
      data.page === undefined
        ? undefined
        : createResourceFormDataI18nValue(data.page || null, lang),
    parent_id: data.parent_id,
    visibility: data.visibility,
  });
}
