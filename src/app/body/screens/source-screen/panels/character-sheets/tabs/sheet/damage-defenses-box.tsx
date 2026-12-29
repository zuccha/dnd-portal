import { HStack } from "@chakra-ui/react";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { DefensePill } from "../../components/defense-pill";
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

  if (!selected.length) return null;
  return (
    <HStack align="center" gap={1} wrap="wrap">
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
