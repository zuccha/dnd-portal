import { Grid, HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import { choiceReferences } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { spellGrantSchema } from "~/models/character-sheets/contributions/spells";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { spellLevels } from "~/models/types/spell-level";
import Checkbox from "~/ui/checkbox";
import Select from "~/ui/select";
import BenefitResourceSearch from "./benefit-resource-search";
import { useChoiceOptions } from "./use-choice-options";

//------------------------------------------------------------------------------
// Spell Grant Editor Props
//------------------------------------------------------------------------------

type SpellGrantEditorProps = {
  choices: Choice[];
  onChange: (value: SpellGrantEditorProps["value"]) => void;
  value: Extract<BenefitContribution, { target: "spells" }>["value"];
};

//------------------------------------------------------------------------------
// Spell Grant Editor
//------------------------------------------------------------------------------

export default function SpellGrantEditor({ choices, onChange, value }: SpellGrantEditorProps) {
  const { t } = useI18nLangContext(labels);
  const catalogue = useActiveSourceCatalogue();
  const options = useChoiceOptions();
  const abilities = [
    ...useCreatureAbilityOptions(),
    ...choiceReferences(
      choices.filter((c) => c.count === 1),
      "enum",
      "ability",
    ).map(reference),
  ];
  const spells = [
    ...choiceReferences(choices, "resource", "spell").map(reference),
    ...options({ type: "resource", kind: "spell", key: "", name: {} }),
  ];
  const classes = options({ type: "resource", kind: "character_class", key: "", name: {} });
  function isCantrip(id: string) {
    const choice = choices.find((c) => `#${c.key}` === id);
    if (choice?.type === "resource" && choice.filters?.levels?.length === 1)
      return choice.filters.levels[0] === 0;
    return catalogue.spell.get(id)?.level === 0;
  }
  const cantrip = isCantrip(value.spell_id);
  return (
    <>
      <Grid templateColumns="repeat(2,minmax(0,1fr))" gap={1}>
        <BenefitResourceSearch
          label={t("spell")}
          options={spells}
          value={value.spell_id}
          onChange={(spell_id) =>
            onChange(
              isCantrip(spell_id)
                ? { ability: value.ability, class_id: value.class_id, spell_id }
                : { ...value, spell_id },
            )
          }
        />
        <Select.Enum
          size="xs"
          minW={0}
          aria-label={t("ability")}
          options={abilities}
          value={value.ability}
          aria-invalid={!abilities.some((o) => o.value === value.ability)}
          onValueChange={(ability) => onChange({ ...value, ability })}
        />
        <Select.Enum
          size="xs"
          minW={0}
          aria-label={t("class")}
          options={[{ label: t("none"), value: "none" }, ...classes]}
          value={value.class_id ?? "none"}
          onValueChange={(id) => onChange({ ...value, class_id: id === "none" ? undefined : id })}
        />
        {!cantrip && (
          <Select.Enum
            size="xs"
            minW={0}
            aria-label={t("preparation")}
            options={spellGrantSchema.shape.preparation
              .unwrap()
              .options.map((v) => ({ label: t(v), value: v }))}
            value={value.preparation ?? "always_prepared"}
            onValueChange={(preparation) => onChange({ ...value, preparation })}
          />
        )}
      </Grid>
      {!cantrip && (
        <HStack wrap="wrap">
          <Checkbox
            label={t("with_slots")}
            value={value.cast_with_slots ?? true}
            onValueChange={(cast_with_slots) => onChange({ ...value, cast_with_slots })}
          />
          <Checkbox
            label={t("without_slots")}
            value={value.cast_without_slots ?? false}
            onValueChange={(cast_without_slots) =>
              onChange({
                ...value,
                cast_without_slots,
                cast_without_slots_level: cast_without_slots
                  ? value.cast_without_slots_level
                  : undefined,
              })
            }
          />
          {value.cast_without_slots && (
            <Select.Enum
              size="xs"
              flex={1}
              aria-label={t("level")}
              options={spellLevels.map((n) => ({
                label: n ? String(n) : t("base"),
                value: String(n),
              }))}
              value={String(value.cast_without_slots_level ?? 0)}
              onValueChange={(v) =>
                onChange({ ...value, cast_without_slots_level: Number(v) || undefined })
              }
            />
          )}
        </HStack>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Reference Option
//------------------------------------------------------------------------------

function reference(value: string) {
  return { label: value, value };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ability: { en: "Spellcasting ability", it: "Caratteristica da incantatore" },
  always_prepared: { en: "Always prepared", it: "Sempre preparato" },
  available: { en: "Available", it: "Disponibile" },
  base: { en: "Base level", it: "Livello base" },
  class: { en: "Class", it: "Classe" },
  level: { en: "Free casting level", it: "Livello senza slot" },
  none: { en: "No class", it: "Nessuna classe" },
  preparation: { en: "Preparation", it: "Preparazione" },
  spell: { en: "Spell", it: "Incantesimo" },
  spellbook: { en: "Spellbook", it: "Grimorio" },
  with_slots: { en: "With slots", it: "Con slot" },
  without_slots: { en: "Without slots", it: "Senza slot" },
};
