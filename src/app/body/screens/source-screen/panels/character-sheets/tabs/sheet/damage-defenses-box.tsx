import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { AddPill, DefensePill } from "../../components/defense-pill";
import DefenseSummary from "../../components/defense-summary";

//------------------------------------------------------------------------------
// Damage Defenses Box Props
//------------------------------------------------------------------------------

type DamageDefensesBoxProps = {
  sources: ComputedCharacterSheet["defense_sources"]["damage_defenses"];
  defenses: Record<string, CharacterDefense>;
};

//------------------------------------------------------------------------------
// Damage Defenses Box
//------------------------------------------------------------------------------

export default function DamageDefensesBox({ sources, defenses }: DamageDefensesBoxProps) {
  function circumstance(id: string) {
    const origin = sources[id]?.origin;
    return origin && "circumstance" in origin ? origin.circumstance : undefined;
  }
  const options = useDamageTypeOptions();
  const selected = options.filter(({ value }) => defenses[value]);

  const { t } = useI18nLangContext(i18nContext);
  return (
    <HStack align="center" gap={1} wrap="wrap">
      <AddPill label={t("add_damage")} />
      <DefenseSummary options={options} sources={sources} />
      {selected
        .filter((o) => sources[o.value]?.value !== "all")
        .map(({ label, value }) => (
          <DefensePill circumstance={circumstance(value)} key={value} defense={defenses[value]}>
            {label}
          </DefensePill>
        ))}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Damage Type Resources
//------------------------------------------------------------------------------

const { useResourceOptions: useDamageTypeOptions } = damageTypeStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  add_damage: { en: "Damage", it: "Danno" },
};
