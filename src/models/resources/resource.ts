import z from "zod";
import { type I18nNumber, i18nNumberSchema } from "~/i18n/i18n-number";
import { type I18nString, i18nStringSchema } from "~/i18n/i18n-string";
import type { KeysOfType } from "~/types";
import { nilUuid } from "~/utils/uuid";
import { resourceKindSchema } from "../types/resource-kind";
import { resourceVisibilitySchema } from "../types/resource-visibility";
import { sourceVersionSchema } from "../types/source-version";

//------------------------------------------------------------------------------
// Resource
//------------------------------------------------------------------------------

export const resourceSchema = z.object({
  description: i18nStringSchema.default({}),
  display_name: i18nStringSchema.default({}),
  id: z.uuid(),
  is_abstract: z.boolean().default(false),
  parent_id: z.uuid().nullable().default(null),
  kind: resourceKindSchema,

  source_code: z.string(),
  source_id: z.string(),
  source_version: sourceVersionSchema,
  is_virtual: z.boolean().optional(),

  image_urls: z.array(z.string()).default([]),
  visibility: resourceVisibilitySchema,

  name: i18nStringSchema,
  page: i18nNumberSchema.nullish(),
});

export type Resource = z.infer<typeof resourceSchema>;

//------------------------------------------------------------------------------
// Default Resource
//------------------------------------------------------------------------------

export const defaultResource: Omit<Resource, "kind"> = {
  description: {},
  display_name: {},
  id: nilUuid,
  image_urls: [],
  is_abstract: false,
  name: {},
  page: {},
  parent_id: null,
  source_code: "",
  source_id: nilUuid,
  source_version: "dnd5_5",
  is_virtual: false,
  visibility: "public",
};

//------------------------------------------------------------------------------
// Resource Translation Fields
//------------------------------------------------------------------------------

export type TranslationFields<R extends Resource> = KeysOfType<
  R,
  I18nNumber | I18nString | undefined | null
>;

export const resourceTranslationFields: TranslationFields<Resource>[] = [
  "description",
  "display_name",
  "name",
  "page",
];

//------------------------------------------------------------------------------
// Resource Name Context
//------------------------------------------------------------------------------

export const resourceNameI18nContext = {
  "name.missing": {
    en: "<Unnamed>",
    it: "<Senza Nome>",
  },
};

//------------------------------------------------------------------------------
// Resource Option
//------------------------------------------------------------------------------

export const resourceOptionSchema = z.object({
  kind: resourceKindSchema,
  label: z.string(),
  name: i18nStringSchema,
  value: z.uuid(),
});

export type ResourceOption<K extends Resource["kind"] = Resource["kind"]> = Omit<
  z.infer<typeof resourceOptionSchema>,
  "kind"
> & { kind: K };

export const defaultResourceOption: Partial<ResourceOption> = {
  label: "",
  name: {},
  value: nilUuid,
};
