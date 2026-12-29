import { z } from "zod";
import { i18nStringSchema } from "~/i18n/i18n-string";
import { evaluateConditions } from "./conditions";
import type { CharacterSheet } from "../character-sheet";
import type { ContributionOrigin } from "../contribution";
import type { FormulaValue } from "../formula";

//------------------------------------------------------------------------------
// Currency
//------------------------------------------------------------------------------

const currencyId = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);

//------------------------------------------------------------------------------
// Currency Label
//------------------------------------------------------------------------------

const currencyLabel = i18nStringSchema.refine((labels) =>
  Object.values(labels).some((label) => label?.trim()),
);

//------------------------------------------------------------------------------
// Currency Definition
//------------------------------------------------------------------------------

export const currencySchema = z.object({
  abbreviation: currencyLabel,
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  id: currencyId,
  name: currencyLabel,
  value_gp: z.number().positive(),
  weight_g: z.number().nonnegative(),
});
export type Currency = z.infer<typeof currencySchema>;

//------------------------------------------------------------------------------
// Currency Contribution
//------------------------------------------------------------------------------

const currencyTarget = z.object({
  condition: z.string().optional(),
  target: z.literal("currencies"),
});

//------------------------------------------------------------------------------
// Currency Operations
//------------------------------------------------------------------------------

export const currencyContributionSchema = z.discriminatedUnion("operation", [
  currencyTarget.extend({ operation: z.literal("grant"), value: currencySchema }),
  currencyTarget.extend({ operation: z.literal("revoke"), value: currencyId }),
]);
export type CurrencyContribution = z.infer<typeof currencyContributionSchema>;

//------------------------------------------------------------------------------
// Currency Balances
//------------------------------------------------------------------------------

export const currencyBalancesSchema = z.record(currencyId, z.number().int().nonnegative());

//------------------------------------------------------------------------------
// Standard Currencies
//------------------------------------------------------------------------------

export const standardCurrencies: Currency[] = [
  {
    abbreviation: { en: "CP", it: "MR" },
    color: "#ba6639",
    id: "copper",
    name: { en: "Copper Piece", it: "Moneta di Rame" },
    value_gp: 0.01,
    weight_g: 10,
  },
  {
    abbreviation: { en: "SP", it: "MA" },
    color: "#a4afbc",
    id: "silver",
    name: { en: "Silver Piece", it: "Moneta d'Argento" },
    value_gp: 0.1,
    weight_g: 10,
  },
  {
    abbreviation: { en: "EP", it: "ME" },
    color: "#ad9c65",
    id: "electrum",
    name: { en: "Electrum Piece", it: "Moneta di Electrum" },
    value_gp: 0.5,
    weight_g: 10,
  },
  {
    abbreviation: { en: "GP", it: "MO" },
    color: "#dda923",
    id: "gold",
    name: { en: "Gold Piece", it: "Moneta d'Oro" },
    value_gp: 1,
    weight_g: 10,
  },
  {
    abbreviation: { en: "PP", it: "MP" },
    color: "#799ca7",
    id: "platinum",
    name: { en: "Platinum Piece", it: "Moneta di Platino" },
    value_gp: 10,
    weight_g: 10,
  },
];

//------------------------------------------------------------------------------
// Compute Currencies
//------------------------------------------------------------------------------

export function computeCurrencies(
  entries: (CurrencyContribution & { origin: ContributionOrigin })[],
  values: Record<string, FormulaValue>,
  { currency: balances, track_coin_weight }: CharacterSheet["inventory"],
) {
  const contributions = evaluateConditions(entries, values);
  const definitions = new Map<string, Currency>();
  const hidden = new Map<string, { currency: Currency; revoke_id: string }>();
  for (const entry of contributions) {
    if (entry.status !== "applied") continue;
    if (entry.operation === "grant") {
      definitions.set(entry.value.id, entry.value);
      hidden.delete(entry.value.id);
    } else {
      const currency = definitions.get(entry.value);
      if (currency && entry.origin.kind === "custom") {
        hidden.set(entry.value, { currency, revoke_id: entry.origin.id });
      }
      definitions.delete(entry.value);
    }
  }
  const currencies = Array.from(definitions.values(), (currency) => ({
    ...currency,
    quantity: Object.hasOwn(balances, currency.id) ? balances[currency.id]! : 0,
  })).sort((a, b) => a.value_gp - b.value_gp);
  return {
    contributions,
    currencies,
    hidden: Array.from(hidden.values()),
    track_coin_weight,
    value_gp: currencies.reduce((sum, c) => sum + c.quantity * c.value_gp, 0),
    weight_g: track_coin_weight
      ? currencies.reduce((sum, c) => sum + c.quantity * c.weight_g, 0)
      : 0,
  };
}
