import type { I18nString } from "~/i18n/i18n-string";
import { defaultResource } from "../../resources/resource";

//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 14
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion14(bundle: RawRecord): RawRecord {
  const source = isRecord(bundle["source"]) ? bundle["source"] : {};
  const resources = isRecord(bundle["resources"]) ? bundle["resources"] : {};
  const conditions: unknown[] = Array.isArray(resources["creature_conditions"])
    ? [...resources["creature_conditions"]]
    : [];
  const existingIds = new Set(conditions.filter(isRecord).map(({ id }) => id));
  const creatures: unknown[] = Array.isArray(resources["creatures"]) ? resources["creatures"] : [];

  function addCondition(key: keyof typeof conditionIds) {
    const id = conditionIds[key];
    if (!existingIds.has(id)) {
      conditions.push({
        ...defaultResource,
        description: {},
        id,
        kind: "creature_condition",
        name: conditionNames[key],
        source_code: source["code"],
        source_id: source["id"],
        source_version: source["version"],
      });
      existingIds.add(id);
    }
    return id;
  }

  function migrateConditionIds(values: unknown): unknown {
    return Array.isArray(values)
      ? values.map((value) =>
          typeof value === "string" && isLegacyCondition(value) ? addCondition(value) : value,
        )
      : values;
  }

  if (glossarySourceIds.has(source["id"])) {
    for (const key of Object.keys(conditionIds)) {
      if (isLegacyCondition(key)) addCondition(key);
    }
  }

  const migratedCreatures = creatures.map((creature) => {
    if (!isRecord(creature)) return creature;
    const { condition_immunities, condition_resistances, condition_vulnerabilities, ...rest } =
      creature;
    return {
      ...rest,
      condition_immunity_ids:
        rest["condition_immunity_ids"] ?? migrateConditionIds(condition_immunities),
      condition_resistance_ids:
        rest["condition_resistance_ids"] ?? migrateConditionIds(condition_resistances),
      condition_vulnerability_ids:
        rest["condition_vulnerability_ids"] ?? migrateConditionIds(condition_vulnerabilities),
    };
  });

  return {
    ...bundle,
    bundle_version: 15,
    resources: {
      ...resources,
      creature_conditions: conditions,
      creatures: migratedCreatures,
    },
  };
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

//------------------------------------------------------------------------------
// Is Legacy Condition
//------------------------------------------------------------------------------

function isLegacyCondition(value: string): value is keyof typeof conditionIds {
  return Object.hasOwn(conditionIds, value);
}

const glossarySourceIds = new Set<unknown>([
  "3bfdf6f7-780e-4d78-8db5-b0d5d05ab6f6", // SRD24
  "14e87a9e-37d6-4589-b369-72416d093449", // PHB24
]);

const conditionIds = {
  blinded: "59c0bb45-edcb-43be-b5e9-b8a3da981b00",
  charmed: "59c0bb45-edcb-43be-b5e9-b8a3da981b01",
  deafened: "59c0bb45-edcb-43be-b5e9-b8a3da981b02",
  exhaustion: "59c0bb45-edcb-43be-b5e9-b8a3da981b03",
  frightened: "59c0bb45-edcb-43be-b5e9-b8a3da981b04",
  grappled: "59c0bb45-edcb-43be-b5e9-b8a3da981b05",
  incapacitated: "59c0bb45-edcb-43be-b5e9-b8a3da981b06",
  invisible: "59c0bb45-edcb-43be-b5e9-b8a3da981b07",
  paralyzed: "59c0bb45-edcb-43be-b5e9-b8a3da981b08",
  petrified: "59c0bb45-edcb-43be-b5e9-b8a3da981b09",
  poisoned: "59c0bb45-edcb-43be-b5e9-b8a3da981b0a",
  prone: "59c0bb45-edcb-43be-b5e9-b8a3da981b0b",
  restrained: "59c0bb45-edcb-43be-b5e9-b8a3da981b0c",
  stunned: "59c0bb45-edcb-43be-b5e9-b8a3da981b0d",
  unconscious: "59c0bb45-edcb-43be-b5e9-b8a3da981b0e",
};

const conditionNames: Record<keyof typeof conditionIds, I18nString> = {
  blinded: { en: "Blinded", it: "Accecato" },
  charmed: { en: "Charmed", it: "Affascinato" },
  deafened: { en: "Deafened", it: "Assordato" },
  exhaustion: { en: "Exhaustion", it: "Indebolimento" },
  frightened: { en: "Frightened", it: "Spaventato" },
  grappled: { en: "Grappled", it: "Afferrato" },
  incapacitated: { en: "Incapacitated", it: "Incapacitato" },
  invisible: { en: "Invisible", it: "Invisibile" },
  paralyzed: { en: "Paralyzed", it: "Paralizzato" },
  petrified: { en: "Petrified", it: "Pietrificato" },
  poisoned: { en: "Poisoned", it: "Avvelenato" },
  prone: { en: "Prone", it: "Prono" },
  restrained: { en: "Restrained", it: "Trattenuto" },
  stunned: { en: "Stunned", it: "Stordito" },
  unconscious: { en: "Unconscious", it: "Privo di Sensi" },
};
