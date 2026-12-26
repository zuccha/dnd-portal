import { HStack, NativeSelect, SimpleGrid, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterDefense, CharacterSheet } from "~/models/character-sheets/character-sheet";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { AddPill, DefensePill } from "../../components/defense-pill";

//------------------------------------------------------------------------------
// Damage Defenses Box Props
//------------------------------------------------------------------------------

type DamageDefensesBoxProps = {
  defenses: CharacterSheet["damage_defenses"];
  onChange: (defenses: CharacterSheet["damage_defenses"]) => void;
};

//------------------------------------------------------------------------------
// Damage Defenses Box
//------------------------------------------------------------------------------

export default function DamageDefensesBox({ defenses, onChange }: DamageDefensesBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const options = useDamageTypeOptions();
  const selected = options.filter(({ value }) => defenses[value]);

  function setDefense(id: string, defense: CharacterDefense | "") {
    const next = { ...defenses };
    if (defense) next[id] = defense;
    else delete next[id];
    onChange(next);
  }

  return (
    <HStack align="center" gap={1} wrap="wrap">
      <AddPill label={t("add_damage")} width="xs">
        {options.length === 0 ? (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        ) : (
          <SimpleGrid columns={1} gap={1.5}>
            {options.map(({ label, value }) => (
              <HStack key={value} justify="space-between" minW={0}>
                <Text fontSize="sm" minW={0} overflowWrap="anywhere">
                  {label}
                </Text>
                <NativeSelect.Root size="xs" w={32}>
                  <NativeSelect.Field
                    aria-label={label}
                    onChange={(event) =>
                      setDefense(value, event.target.value as CharacterDefense | "")
                    }
                    value={defenses[value] ?? ""}
                  >
                    <option value="">{t("none")}</option>
                    {defenseOrder.map((defense) => (
                      <option key={defense} value={defense}>
                        {t(defense)}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </HStack>
            ))}
          </SimpleGrid>
        )}
      </AddPill>
      {selected.map(({ label, value }) => {
        const defense = defenses[value]!;
        return (
          <DefensePill
            key={value}
            defense={defense}
            onRemove={() => setDefense(value, "")}
            removeLabel={ti("remove", label)}
          >
            {label}
          </DefensePill>
        );
      })}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Damage Type Resources
//------------------------------------------------------------------------------

const { useResourceOptions: useDamageTypeOptions } = damageTypeStore;

//------------------------------------------------------------------------------
// Defense Order
//------------------------------------------------------------------------------

const defenseOrder: CharacterDefense[] = ["resistance", "vulnerability", "immunity"];

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  add_damage: { en: "Damage Defense", it: "Difesa ai Danni" },
  empty: { en: "No damage types available.", it: "Nessun tipo di danno disponibile." },
  immunity: { en: "Immunity", it: "Immunità" },
  none: { en: "None", it: "Nessuna" },
  remove: { en: "Remove <1>", it: "Rimuovi <1>" },
  resistance: { en: "Resistance", it: "Resistenza" },
  title: { en: "Damage Defenses", it: "Difese ai Danni" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
