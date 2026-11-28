import Dexie, { type Table } from "dexie";
import { nilUuid } from "~/utils/uuid";
import { characterOptionTypeIdByLegacyKind } from "../resources/character-option-types/character-option-type";
import { printDeckEntryUnionSchema, type PrintDeckEntryUnion } from "./print-deck-entry";

//------------------------------------------------------------------------------
// Persisted Print Deck
//------------------------------------------------------------------------------

type PersistedPrintDeck = {
  entries: PrintDeckEntryUnion[];
  id: string;
};

//------------------------------------------------------------------------------
// Print Deck Indexed DB
//------------------------------------------------------------------------------

class PrintDeckIndexedDb extends Dexie {
  decks!: Table<PersistedPrintDeck, string>;

  constructor() {
    super("dnd-portal-print-deck");
    this.version(1).stores({ decks: "&id" });
  }
}

const db = new PrintDeckIndexedDb();
const deckId = "default";

//------------------------------------------------------------------------------
// Parse Print Deck Entries
//------------------------------------------------------------------------------

function parsePrintDeckEntries(value: unknown): PrintDeckEntryUnion[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    const parsed = printDeckEntryUnionSchema.safeParse(migratePrintDeckEntry(entry));
    return parsed.success ? [parsed.data] : [];
  });
}

//------------------------------------------------------------------------------
// Migrate Print Deck Entry
//------------------------------------------------------------------------------

function migratePrintDeckEntry(entry: unknown): unknown {
  if (!isRecord(entry) || !isRecord(entry["resource"])) return entry;

  const resource = entry["resource"];
  const legacyKind = resource["kind"];
  const isLegacyOption =
    legacyKind === "eldritch_invocation" || legacyKind === "maneuver" || legacyKind === "metamagic";
  if (!isLegacyOption && legacyKind !== "character_option") return entry;

  const typeId = isLegacyOption
    ? characterOptionTypeIdByLegacyKind[legacyKind]
    : isRecord(resource["character_option_type"])
      ? resource["character_option_type"]["id"]
      : undefined;
  const legacyCurrencyKind =
    legacyKind === "metamagic" || typeId === characterOptionTypeIdByLegacyKind.metamagic
      ? "metamagic"
      : undefined;
  const legacyCurrency = legacyCurrencyKind ? legacyCurrencyByKind[legacyCurrencyKind] : undefined;
  const currency = localizedCurrency(legacyCurrency, entry["lang"]);
  const emptyLocalizedField = { label: "", value: "", value_with_label: "" };
  const optionType = isRecord(resource["character_option_type"])
    ? resource["character_option_type"]
    : {};
  const hasOptionType = typeof typeId === "string" && typeId !== nilUuid;
  const optionTypeName =
    typeof optionType["name"] === "string"
      ? optionType["name"]
      : isLegacyOption
        ? localizedLegacyOptionTypeName(legacyKind, entry["lang"])
        : typeof resource["descriptor"] === "string"
          ? resource["descriptor"]
          : "";
  const oldCost = resource["sorcery_points"];
  const migratedCost = isRecord(oldCost)
    ? {
        amount: oldCost["value"] ?? "",
        label: localizedCostLabel(entry["lang"]),
        value: oldCost["value_with_label"] ?? oldCost["value"] ?? "",
      }
    : normalizeLocalizedCost(resource["cost"], entry["lang"]);
  const migratedResource: Record<string, unknown> = {
    ...resource,
    character_option_type: hasOptionType
      ? {
          ...optionType,
          currency: optionType["currency"] ?? currency.singular,
          currency_plural: optionType["currency_plural"] ?? currency.plural,
          id: typeId,
          kind: "character_option_type",
          name: optionTypeName,
        }
      : null,
    cost: migratedCost,
    kind: "character_option",
    minimum_class_level:
      resource["minimum_class_level"] ?? resource["minimum_warlock_level"] ?? emptyLocalizedField,
  };
  delete migratedResource["sorcery_points"];
  delete migratedResource["minimum_warlock_level"];

  return { ...entry, resource: migratedResource };
}

//------------------------------------------------------------------------------
// Localized Legacy Currency
//------------------------------------------------------------------------------

function localizedCurrency(
  currency: Record<string, { plural: string; singular: string }> | undefined,
  lang: unknown,
) {
  const value = typeof lang === "string" ? currency?.[lang] : undefined;
  return value ?? { plural: "", singular: "" };
}

//------------------------------------------------------------------------------
// Localized Cost Label
//------------------------------------------------------------------------------

function localizedCostLabel(lang: unknown): string {
  const labels: Record<string, string> = {
    en: "Cost",
    it: "Costo",
  };
  return typeof lang === "string" ? (labels[lang] ?? "") : "";
}

//------------------------------------------------------------------------------
// Localized Legacy Option Type Name
//------------------------------------------------------------------------------

function localizedLegacyOptionTypeName(kind: string, lang: unknown): string {
  const names: Record<string, Record<string, string>> = {
    eldritch_invocation: { en: "Eldritch Invocation", it: "Supplica Occulta" },
    maneuver: { en: "Maneuver", it: "Manovra" },
    metamagic: { en: "Metamagic", it: "Metamagia" },
  };
  const values = names[kind];
  return typeof lang === "string" ? (values?.[lang] ?? "") : "";
}

//------------------------------------------------------------------------------
// Normalize Localized Cost
//------------------------------------------------------------------------------

function normalizeLocalizedCost(value: unknown, lang: unknown) {
  if (!isRecord(value)) return { amount: "", label: localizedCostLabel(lang), value: "" };

  const amount = typeof value["amount"] === "string" ? value["amount"] : value["value"];
  const displayValue =
    typeof value["amount"] === "string"
      ? value["value"]
      : (value["value_with_label"] ?? value["value"]);

  return {
    amount: typeof amount === "string" ? amount : "",
    label: localizedCostLabel(lang),
    value: typeof displayValue === "string" ? displayValue : "",
  };
}

//------------------------------------------------------------------------------
// Legacy Currency By Kind
//------------------------------------------------------------------------------

const legacyCurrencyByKind: Partial<
  Record<"metamagic", Record<string, { plural: string; singular: string }>>
> = {
  metamagic: {
    en: { plural: "Sorcery Points", singular: "Sorcery Point" },
    it: { plural: "Punti Stregoneria", singular: "Punto Stregoneria" },
  },
};

//------------------------------------------------------------------------------
// Is Record
//------------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

//------------------------------------------------------------------------------
// Load Print Deck
//------------------------------------------------------------------------------

export async function loadPrintDeck(): Promise<PrintDeckEntryUnion[]> {
  const persisted = await db.decks.get(deckId);
  if (persisted) return parsePrintDeckEntries(persisted.entries);

  const legacyValue = localStorage.getItem("print_deck");
  if (legacyValue === null) return [];

  let entries: PrintDeckEntryUnion[] = [];
  try {
    entries = parsePrintDeckEntries(JSON.parse(legacyValue));
  } catch {
    entries = [];
  }

  await savePrintDeck(entries);
  localStorage.removeItem("print_deck");
  return entries;
}

//------------------------------------------------------------------------------
// Save Print Deck
//------------------------------------------------------------------------------

export async function savePrintDeck(entries: PrintDeckEntryUnion[]): Promise<void> {
  await db.decks.put({ entries: structuredClone(entries), id: deckId });
}
