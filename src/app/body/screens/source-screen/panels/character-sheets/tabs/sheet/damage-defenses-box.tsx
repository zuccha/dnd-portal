import { HStack } from "@chakra-ui/react";
import type { I18nString } from "~/i18n/i18n-string";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { DefensePill } from "../../components/defense-pill";

//------------------------------------------------------------------------------
// Damage Defenses Box Props
//------------------------------------------------------------------------------

type DamageDefensesBoxProps = {
  circumstances: Record<string, I18nString | undefined>;
  defenses: Record<string, CharacterDefense>;
};

//------------------------------------------------------------------------------
// Damage Defenses Box
//------------------------------------------------------------------------------

export default function DamageDefensesBox({ circumstances, defenses }: DamageDefensesBoxProps) {
  const options = useDamageTypeOptions();
  const selected = options.filter(({ value }) => defenses[value]);

  if (!selected.length) return null;
  return (
    <HStack align="center" gap={1} wrap="wrap">
      {selected.map(({ label, value }) => (
        <DefensePill circumstance={circumstances[value]} key={value} defense={defenses[value]}>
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
