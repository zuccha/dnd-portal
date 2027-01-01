import {
  type SourceBundle,
  type SourceBundleWithoutRegistry,
  sourceBundleVersion,
  sourceBundleSchema,
  sourceBundleWithoutRegistrySchema,
} from "../source-bundle";
import { migrateSourceBundleVersion1 } from "./migrate-source-bundle-version-1";
import { migrateSourceBundleVersion2 } from "./migrate-source-bundle-version-2";
import { migrateSourceBundleVersion3 } from "./migrate-source-bundle-version-3";
import { migrateSourceBundleVersion4 } from "./migrate-source-bundle-version-4";
import { migrateSourceBundleVersion5 } from "./migrate-source-bundle-version-5";
import { migrateSourceBundleVersion6 } from "./migrate-source-bundle-version-6";
import { migrateSourceBundleVersion7 } from "./migrate-source-bundle-version-7";
import { migrateSourceBundleVersion8 } from "./migrate-source-bundle-version-8";
import { migrateSourceBundleVersion9 } from "./migrate-source-bundle-version-9";
import { migrateSourceBundleVersion10 } from "./migrate-source-bundle-version-10";
import { migrateSourceBundleVersion11 } from "./migrate-source-bundle-version-11";
import { migrateSourceBundleVersion12 } from "./migrate-source-bundle-version-12";
import { migrateSourceBundleVersion13 } from "./migrate-source-bundle-version-13";
import { migrateSourceBundleVersion14 } from "./migrate-source-bundle-version-14";
import { migrateSourceBundleVersion15 } from "./migrate-source-bundle-version-15";
import { migrateSourceBundleVersion16 } from "./migrate-source-bundle-version-16";
import { migrateSourceBundleVersion17 } from "./migrate-source-bundle-version-17";
import { migrateSourceBundleVersion18 } from "./migrate-source-bundle-version-18";
import { migrateSourceBundleVersion19 } from "./migrate-source-bundle-version-19";
import { migrateSourceBundleVersion20 } from "./migrate-source-bundle-version-20";
import { migrateSourceBundleVersion21 } from "./migrate-source-bundle-version-21";
import { migrateSourceBundleVersion22 } from "./migrate-source-bundle-version-22";
import { migrateSourceBundleVersion23 } from "./migrate-source-bundle-version-23";
import { migrateSourceBundleVersion24 } from "./migrate-source-bundle-version-24";
import { migrateSourceBundleVersion25 } from "./migrate-source-bundle-version-25";

//------------------------------------------------------------------------------
// Raw Bundle
//------------------------------------------------------------------------------

type RawBundle = Record<string, unknown>;

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is RawBundle {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

//------------------------------------------------------------------------------
// Source Bundle Migrations
//------------------------------------------------------------------------------

const sourceBundleMigrations: Record<number, (bundle: RawBundle) => RawBundle> = {
  1: migrateSourceBundleVersion1,
  2: migrateSourceBundleVersion2,
  3: migrateSourceBundleVersion3,
  4: migrateSourceBundleVersion4,
  5: migrateSourceBundleVersion5,
  6: migrateSourceBundleVersion6,
  7: migrateSourceBundleVersion7,
  8: migrateSourceBundleVersion8,
  9: migrateSourceBundleVersion9,
  10: migrateSourceBundleVersion10,
  11: migrateSourceBundleVersion11,
  12: migrateSourceBundleVersion12,
  13: migrateSourceBundleVersion13,
  14: migrateSourceBundleVersion14,
  15: migrateSourceBundleVersion15,
  16: migrateSourceBundleVersion16,
  17: migrateSourceBundleVersion17,
  18: migrateSourceBundleVersion18,
  19: migrateSourceBundleVersion19,
  20: migrateSourceBundleVersion20,
  21: migrateSourceBundleVersion21,
  22: migrateSourceBundleVersion22,
  23: migrateSourceBundleVersion23,
  24: migrateSourceBundleVersion24,
  25: migrateSourceBundleVersion25,
};

//------------------------------------------------------------------------------
// Migrate Source Bundle
//------------------------------------------------------------------------------

function migrateSourceBundle(input: unknown): unknown {
  if (!isRecord(input)) throw new Error("Invalid source bundle");

  let version = input["bundle_version"] ?? 1;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new Error("Invalid source bundle version");
  }

  if (version > sourceBundleVersion) {
    throw new Error(`Unsupported source bundle version: ${version}`);
  }

  let migratedBundle = input;
  while (version < sourceBundleVersion) {
    const migration = sourceBundleMigrations[version];
    if (!migration) throw new Error(`Missing source bundle migration: ${version}`);
    migratedBundle = migration(migratedBundle);
    version += 1;
  }

  return { ...migratedBundle, bundle_version: sourceBundleVersion };
}

//------------------------------------------------------------------------------
// Parse Source Bundle
//------------------------------------------------------------------------------

export function parseSourceBundle(input: unknown): SourceBundle {
  return sourceBundleSchema.parse(migrateSourceBundle(input));
}

//------------------------------------------------------------------------------
// Parse Source Bundle Without Registry Metadata
//------------------------------------------------------------------------------

export function parseSourceBundleWithoutRegistry(input: unknown): SourceBundleWithoutRegistry {
  return sourceBundleWithoutRegistrySchema.parse(migrateSourceBundle(input));
}
