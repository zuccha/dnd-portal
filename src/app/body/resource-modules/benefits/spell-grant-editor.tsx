import { Grid, HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import { choiceReferences } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { sourceReference } from "~/models/character-sheets/choices/sources";
import { castingModes, spellGrantSchema } from "~/models/character-sheets/contributions/spells";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { spellLevels } from "~/models/types/spell-level";
import Checkbox from "~/ui/checkbox";
import Input from "~/ui/input";
import Select from "~/ui/select";
import { useResourceEditorLang } from "../resource-editor-language-context";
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
  const { lang } = useResourceEditorLang();
  const casting = value.casting ?? "ability";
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
  function isCantrip(id: string) {
    const choice = choices.flatMap((c) => c.sources.filter((s) => sourceReference(c, s) === id))[0];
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
                ? {
                    ...value,
                    cast_with_slots: undefined,
                    cast_without_slots: undefined,
                    cast_without_slots_level: undefined,
                    preparation: undefined,
                    spell_id,
                  }
                : { ...value, spell_id },
            )
          }
        />
        <Select.Enum
          size="xs"
          minW={0}
          aria-label={t("casting")}
          options={castingModes.map((mode) => ({ label: t(mode), value: mode }))}
          value={casting}
          onValueChange={(mode) =>
            onChange({
              ...value,
              ability: mode === "ability" ? "intelligence" : undefined,
              attack_bonus: undefined,
              casting: mode,
              save_dc: undefined,
            })
          }
        />
        {casting === "fixed" &&
          (["save_dc", "attack_bonus"] as const).map((key) => (
            <Input
              key={key}
              type="number"
              size="xs"
              placeholder={t(key)}
              aria-label={t(key)}
              aria-invalid={
                (value.save_dc === undefined && value.attack_bonus === undefined) ||
                (key === "save_dc" && value.save_dc !== undefined && value.save_dc < 1)
              }
              value={value[key]?.toString() ?? ""}
              onValueChange={(text) =>
                onChange({ ...value, [key]: text === "" ? undefined : Number(text) })
              }
            />
          ))}
        {casting === "ability" && (
          <Select.Enum
            size="xs"
            minW={0}
            aria-label={t("ability")}
            options={abilities}
            value={value.ability ?? ""}
            aria-invalid={!abilities.some((o) => o.value === value.ability)}
            onValueChange={(ability) => onChange({ ...value, ability })}
          />
        )}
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
      <Input
        aria-label={t("notes")}
        bgColor="bg.info"
        placeholder={t("notes")}
        size="xs"
        value={value.notes?.[lang] ?? ""}
        onValueChange={(text) => onChange({ ...value, notes: { ...value.notes, [lang]: text } })}
      />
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
  ability: { en: "Specific ability", it: "Caratteristica specifica" },
  attack_bonus: { en: "Attack bonus", it: "Bonus di attacco" },
  always_prepared: { en: "Always prepared", it: "Sempre preparato" },
  available: { en: "Available", it: "Disponibile" },
  base: { en: "Base level", it: "Livello base" },
  casting: { en: "Casting mode", it: "Modalità di lancio" },
  fixed: { en: "Fixed values", it: "Valori fissi" },
  notes: { en: "Casting notes", it: "Note di lancio" },
  save_dc: { en: "Save DC", it: "CD del tiro salvezza" },
  spellcasting: { en: "User's spellcasting ability", it: "Caratteristica da incantatore del PG" },
  level: { en: "Free casting level", it: "Livello senza slot" },
  preparation: { en: "Preparation", it: "Preparazione" },
  spell: { en: "Spell", it: "Incantesimo" },
  spellbook: { en: "Spellbook", it: "Grimorio" },
  with_slots: { en: "With slots", it: "Con slot" },
  without_slots: { en: "Without slots", it: "Senza slot" },
};
