import { translate } from "~/i18n/i18n-string";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";

//------------------------------------------------------------------------------
// Format Damage
//------------------------------------------------------------------------------

export function formatDamage(value: number | undefined, dice: string) {
  if (value === undefined) return "—";
  if (!dice) return String(Math.max(0, value));
  const base = dice.replace(/^\+ /, "");
  return value ? `${base} ${value < 0 ? "-" : "+"} ${Math.abs(value)}` : base;
}

//------------------------------------------------------------------------------
// Format Additional Damage
//------------------------------------------------------------------------------

export function formatAdditionalDamage(
  parts: ComputedStatistic["additional_damage"],
  types: SheetCatalogue["damage_type"],
  lang: Parameters<typeof translate>[1],
) {
  return (parts ?? [])
    .map(({ damage_type_id, dice, value }) => {
      const type = types.get(damage_type_id);
      const name = type ? translate(type.display_name, lang) || translate(type.name, lang) : "—";
      const amount = dice ? formatDamage(value, dice) : String(value);
      return `${amount.startsWith("-") ? "" : "+ "}${amount} ${name}`;
    })
    .join(" ");
}
