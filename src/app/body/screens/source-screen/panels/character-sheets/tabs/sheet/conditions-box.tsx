import { Checkbox, HStack, Icon, NativeSelect, SimpleGrid, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { I18nString } from "~/i18n/i18n-string";
import type { CharacterDefense, CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import { ImmunityIcon, ResistanceIcon, VulnerabilityIcon } from "../../components/defense-icons";
import { AddPill, DefensePill } from "../../components/defense-pill";
import DefenseSummary from "../../components/defense-summary";

//------------------------------------------------------------------------------
// Conditions Box Props
//------------------------------------------------------------------------------

type ConditionsBoxProps = {
  active: CharacterSheet["conditions"];
  sources: ComputedCharacterSheet["defense_sources"]["damage_defenses"];
  defenses: Record<string, CharacterDefense>;
  onChange: (conditions: CharacterSheet["conditions"]) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Conditions Box
//------------------------------------------------------------------------------

export default function ConditionsBox({
  active,
  sources,
  defenses,
  onChange,
  palette,
}: ConditionsBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  function circumstance(id: string) {
    const origin = sources[id]?.origin;
    return origin && "circumstance" in origin ? origin.circumstance : undefined;
  }
  const resources = useConditionOptions();
  const options = resources.map(({ label, value }) => ({
    circumstance: circumstance(value),
    defense: defenses[value],
    id: value,
    label,
    level: active.find(({ condition_id }) => condition_id === value)?.level ?? 0,
    maxLevel: getResource(value)?.max_level ?? 1,
  }));
  const binary = options.filter(({ maxLevel }) => maxLevel === 1);
  const graded = options.filter(({ maxLevel }) => maxLevel > 1);

  function setLevel(id: string, level: number) {
    const next = active.filter(({ condition_id }) => condition_id !== id);
    if (level > 0) next.push({ condition_id: id, level });
    onChange(next);
  }

  return (
    <HStack align="center" gap={1} wrap="wrap">
      <AddPill label={t("add_condition")} width="sm">
        {options.length === 0 ? (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        ) : (
          <>
            <SimpleGrid columns={2} gap={2}>
              {binary.map(({ circumstance, defense, id, label, level }) => (
                <Checkbox.Root
                  key={id}
                  checked={level > 0}
                  cursor="pointer"
                  onCheckedChange={({ checked }) => setLevel(id, checked ? 1 : 0)}
                  size="sm"
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control
                    cursor="pointer"
                    _checked={{
                      bg: { base: palette[800], _dark: palette[100] },
                      borderColor: "transparent",
                      color: "bg.panel",
                    }}
                  >
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Checkbox.Label cursor="pointer">
                    <ConditionLabel circumstance={circumstance} defense={defense} label={label} />
                  </Checkbox.Label>
                </Checkbox.Root>
              ))}
            </SimpleGrid>
            {graded.map(({ circumstance, defense, id, label, level, maxLevel }) => (
              <HStack
                key={id}
                as="label"
                borderTopWidth="thin"
                fontSize="sm"
                justify="space-between"
                mt={3}
                pt={3}
              >
                <ConditionLabel circumstance={circumstance} defense={defense} label={label} />
                <NativeSelect.Root size="xs" w={16}>
                  <NativeSelect.Field
                    aria-label={label}
                    onChange={(event) => setLevel(id, Number(event.target.value))}
                    value={level}
                  >
                    {Array.from({ length: maxLevel + 1 }, (_, n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </HStack>
            ))}
          </>
        )}
      </AddPill>
      <DefenseSummary conditions options={resources} sources={sources} />
      {active.map(({ condition_id, level }) => {
        const condition = options.find(({ id }) => id === condition_id);
        const label = condition?.label ?? t("missing");
        const pillLabel =
          condition?.maxLevel && condition.maxLevel > 1 ? `${label} ${level}` : label;
        const removeLabel = ti("remove", label);
        const onRemove = () => setLevel(condition_id, 0);

        return (
          <DefensePill
            key={condition_id}
            circumstance={condition?.circumstance}
            defense={condition?.defense}
            onRemove={onRemove}
            removeLabel={removeLabel}
          >
            {pillLabel}
          </DefensePill>
        );
      })}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Condition Label Props
//------------------------------------------------------------------------------

type ConditionLabelProps = {
  circumstance?: I18nString;
  defense: CharacterDefense | undefined;
  label: string;
};

//------------------------------------------------------------------------------
// Condition Label
//------------------------------------------------------------------------------

function ConditionLabel({ circumstance, defense, label }: ConditionLabelProps) {
  return (
    <HStack as="span" display="inline-flex" gap={1}>
      {label}
      {defense && <ConditionDefenseMarker circumstance={circumstance} defense={defense} />}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Condition Defense Marker Props
//------------------------------------------------------------------------------

type ConditionDefenseMarkerProps = {
  circumstance?: I18nString;
  defense: NonNullable<CharacterLabelDefense>;
};

//------------------------------------------------------------------------------
// Condition Defense Marker
//------------------------------------------------------------------------------

function ConditionDefenseMarker({ circumstance, defense }: ConditionDefenseMarkerProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const label = [t(defense), circumstance?.[lang]].filter(Boolean).join(": ");

  return (
    <Tooltip content={label}>
      <Icon
        as={
          defense === "immunity"
            ? ImmunityIcon
            : defense === "resistance"
              ? ResistanceIcon
              : VulnerabilityIcon
        }
        aria-label={label}
        boxSize="0.67em"
        color={
          defense === "immunity"
            ? "fg.immunity"
            : defense === "resistance"
              ? "fg.resistance"
              : "fg.vulnerability"
        }
      />
    </Tooltip>
  );
}

//------------------------------------------------------------------------------
// Condition Resources
//------------------------------------------------------------------------------

type CharacterLabelDefense = CharacterDefense;

const { getResource, useResourceOptions: useConditionOptions } = creatureConditionStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  add_condition: { en: "Condition", it: "Condizione" },
  empty: { en: "No conditions available.", it: "Nessuna condizione disponibile." },
  immunity: { en: "Immunity", it: "Immunità" },
  missing: { en: "Unavailable condition", it: "Condizione non disponibile" },
  remove: { en: "Remove <1>", it: "Rimuovi <1>" },
  resistance: { en: "Resistance", it: "Resistenza" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
