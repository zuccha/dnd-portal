import { nilUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 12
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion12(bundle: RawRecord): RawRecord {
  const resources = isRecord(bundle["resources"]) ? bundle["resources"] : {};
  const source = isRecord(bundle["source"]) ? bundle["source"] : {};
  const characterOptions = Array.isArray(resources["character_options"])
    ? resources["character_options"].filter(isRecord)
    : [];
  const characterOptionTypes = Array.isArray(resources["character_option_types"])
    ? resources["character_option_types"].filter(isRecord)
    : [];

  for (const [legacyKind, legacyCollection, typeName] of legacyOptionTypes) {
    const legacyOptions = Array.isArray(resources[legacyCollection])
      ? resources[legacyCollection].filter(isRecord)
      : [];
    if (legacyOptions.length === 0) continue;

    const optionTypeId = characterOptionTypeIdByLegacyKind[legacyKind];
    const firstOption = legacyOptions[0]!;
    if (!characterOptionTypes.some(({ id }) => id === optionTypeId)) {
      characterOptionTypes.push({
        code: source["code"] ?? firstOption["source_code"],
        currency: {},
        currency_plural: {},
        id: optionTypeId,
        image_url: null,
        is_virtual: false,
        kind: "character_option_type",
        name: typeName,
        page: {},
        source_code: source["code"] ?? firstOption["source_code"],
        source_id: source["id"] ?? firstOption["source_id"],
        source_version: source["version"] ?? firstOption["source_version"],
        visibility: "public",
      });
    }

    characterOptions.push(
      ...legacyOptions.map((option) => ({
        ...option,
        character_option_type_id: optionTypeId,
        cost:
          legacyKind === "metamagic"
            ? (option["sorcery_points"] ?? option["cost"] ?? null)
            : (option["cost"] ?? null),
        kind: "character_option",
        minimum_class_level:
          typeof option["minimum_class_level"] === "number"
            ? option["minimum_class_level"]
            : typeof option["minimum_warlock_level"] === "number"
              ? option["minimum_warlock_level"]
              : 0,
      })),
    );
  }

  const migratedOptionTypes = characterOptionTypes.map((optionType) => ({
    ...optionType,
    currency:
      optionType["id"] === characterOptionTypeIdByLegacyKind.metamagic
        ? legacyMetamagicCurrency.singular
        : (optionType["currency"] ?? {}),
    currency_plural:
      optionType["id"] === characterOptionTypeIdByLegacyKind.metamagic
        ? legacyMetamagicCurrency.plural
        : (optionType["currency_plural"] ?? {}),
  }));
  const migratedOptions = characterOptions.map((option) => {
    const migratedOption: RawRecord = {
      ...option,
      character_option_type_id:
        option["character_option_type_id"] === nilUuid ? null : option["character_option_type_id"],
      cost: option["sorcery_points"] ?? option["cost"] ?? null,
      kind: "character_option",
      minimum_class_level:
        typeof option["minimum_class_level"] === "number"
          ? option["minimum_class_level"]
          : typeof option["minimum_warlock_level"] === "number"
            ? option["minimum_warlock_level"]
            : 0,
    };
    delete migratedOption["sorcery_points"];
    delete migratedOption["minimum_warlock_level"];
    return migratedOption;
  });

  const migratedResources: RawRecord = {
    ...resources,
    character_options: migratedOptions,
    character_option_types: migratedOptionTypes,
  };

  for (const [, legacyCollection] of legacyOptionTypes) delete migratedResources[legacyCollection];
  rewriteLegacyOptionLinks(migratedResources);

  return {
    ...bundle,
    bundle_version: 13,
    resources: migratedResources,
  };
}

//------------------------------------------------------------------------------
// Character Option Type IDs by Legacy Kind
//------------------------------------------------------------------------------

const characterOptionTypeIdByLegacyKind = {
  eldritch_invocation: "6d2292aa-19c6-4a95-9be9-b070c8455731",
  maneuver: "7a0b79dc-6ee4-43f1-a76a-218648b31964",
  metamagic: "852cf8a8-d526-4e18-a41d-f5265c5687d8",
} as const;

//------------------------------------------------------------------------------
// Legacy Option Types
//------------------------------------------------------------------------------

const legacyOptionTypes = [
  [
    "eldritch_invocation",
    "eldritch_invocations",
    { en: "Eldritch Invocation", it: "Supplica Occulta" },
  ],
  ["maneuver", "maneuvers", { en: "Maneuver", it: "Manovra" }],
  ["metamagic", "metamagics", { en: "Metamagic", it: "Metamagia" }],
] as const;

//------------------------------------------------------------------------------
// Legacy Metamagic Currency
//------------------------------------------------------------------------------

const legacyMetamagicCurrency = {
  plural: {
    en: "Sorcery Points",
    it: "Punti Stregoneria",
  },
  singular: {
    en: "Sorcery Point",
    it: "Punto Stregoneria",
  },
};

//------------------------------------------------------------------------------
// Rewrite Legacy Option Links
//------------------------------------------------------------------------------

function rewriteLegacyOptionLinks(value: unknown): void {
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      value[index] = rewriteLegacyOptionLinksInValue(value[index]);
    }
    return;
  }

  if (!isRecord(value)) return;
  for (const [key, entry] of Object.entries(value)) {
    value[key] = rewriteLegacyOptionLinksInValue(entry);
  }
}

//------------------------------------------------------------------------------
// Rewrite Legacy Option Links In Value
//------------------------------------------------------------------------------

function rewriteLegacyOptionLinksInValue(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replaceAll(
      /\[\[(?:eldritch_invocation|maneuver|metamagic):/g,
      "[[character_option:",
    );
  }

  rewriteLegacyOptionLinks(value);
  return value;
}
