//------------------------------------------------------------------------------
// Raw Record
//------------------------------------------------------------------------------

type RawRecord = Record<string, unknown>;

//------------------------------------------------------------------------------
// Damage Type IDs
//------------------------------------------------------------------------------

const damageTypeIdByName = {
  acid: "e7f365c8-88e0-5f60-8b93-007a0a7c1201",
  bludgeoning: "e7f365c8-88e0-5f60-8b93-007a0a7c1202",
  cold: "e7f365c8-88e0-5f60-8b93-007a0a7c1203",
  fire: "e7f365c8-88e0-5f60-8b93-007a0a7c1204",
  force: "e7f365c8-88e0-5f60-8b93-007a0a7c1205",
  lightning: "e7f365c8-88e0-5f60-8b93-007a0a7c1206",
  necrotic: "e7f365c8-88e0-5f60-8b93-007a0a7c1207",
  piercing: "e7f365c8-88e0-5f60-8b93-007a0a7c1208",
  poison: "e7f365c8-88e0-5f60-8b93-007a0a7c1209",
  psychic: "e7f365c8-88e0-5f60-8b93-007a0a7c1210",
  radiant: "e7f365c8-88e0-5f60-8b93-007a0a7c1211",
  slashing: "e7f365c8-88e0-5f60-8b93-007a0a7c1212",
  thunder: "e7f365c8-88e0-5f60-8b93-007a0a7c1213",
} as const;

//------------------------------------------------------------------------------
// Migrate Source Bundle Version 19
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion19(bundle: RawRecord): RawRecord {
  const resources = bundle["resources"];
  if (!isRecord(resources)) return { ...bundle, bundle_version: 20 };
  return {
    ...bundle,
    bundle_version: 20,
    resources: {
      ...resources,
      creatures: mapResources(resources["creatures"], (resource) => ({
        ...resource,
        damage_immunities: mapDamageTypes(resource["damage_immunities"]),
        damage_resistances: mapDamageTypes(resource["damage_resistances"]),
        damage_vulnerabilities: mapDamageTypes(resource["damage_vulnerabilities"]),
      })),
      weapons: mapResources(resources["weapons"], (resource) => ({
        ...resource,
        damage_type:
          damageTypeIdByName[resource["damage_type"] as keyof typeof damageTypeIdByName] ??
          resource["damage_type"],
      })),
    },
  };
}

//------------------------------------------------------------------------------
// Map Damage Types
//------------------------------------------------------------------------------

function mapDamageTypes(value: unknown): unknown {
  return Array.isArray(value)
    ? value.map((name) => damageTypeIdByName[name as keyof typeof damageTypeIdByName] ?? name)
    : value;
}

//------------------------------------------------------------------------------
// Map Resources
//------------------------------------------------------------------------------

function mapResources(value: unknown, map: (resource: RawRecord) => RawRecord): unknown {
  return Array.isArray(value)
    ? value.map((resource) => (isRecord(resource) ? map(resource) : resource))
    : value;
}

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
