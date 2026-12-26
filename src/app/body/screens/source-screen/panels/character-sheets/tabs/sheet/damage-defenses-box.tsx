import { HStack } from "@chakra-ui/react";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { DefensePill } from "../../components/defense-pill";

//------------------------------------------------------------------------------
// Damage Defenses Box Props
//------------------------------------------------------------------------------

type DamageDefensesBoxProps = {
  defenses: Record<string, CharacterDefense>;
};

//------------------------------------------------------------------------------
// Damage Defenses Box
//------------------------------------------------------------------------------

export default function DamageDefensesBox({ defenses }: DamageDefensesBoxProps) {
  const options = useDamageTypeOptions();
  const selected = options.filter(({ value }) => defenses[value]);

  if (!selected.length) return null;
  return (
    <HStack align="center" gap={1} wrap="wrap">
      {selected.map(({ label, value }) => (
        <DefensePill key={value} defense={defenses[value]}>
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
