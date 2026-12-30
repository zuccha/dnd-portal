import { GridItem } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import { benefitContributionSchema } from "~/models/character-sheets/benefit";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import {
  choiceReferences,
  resourceTargets as kinds,
} from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { sizeContributionOptions } from "~/models/character-sheets/contributions/targets";
import { resourceNameI18nContext } from "~/models/resources/resource";
import { armorTypeSchema, useArmorTypeOptions } from "~/models/types/armor-type";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { weaponTypeSchema, useWeaponTypeOptions } from "~/models/types/weapon-type";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import BenefitResourceSearch from "./benefit-resource-search";

//------------------------------------------------------------------------------
// Contribution Value Select Props
//------------------------------------------------------------------------------

type ContributionValueSelectProps = {
  choices: Choice[];
  entry: Exclude<
    Extract<BenefitContribution, { value: string }>,
    { target: "currencies" | "equipment_slots" }
  >;
  onChange: (
    next: Exclude<
      Extract<BenefitContribution, { value: string }>,
      { target: "currencies" | "equipment_slots" }
    >,
  ) => void;
};

//------------------------------------------------------------------------------
// Contribution Value Select
//------------------------------------------------------------------------------

export default function ContributionValueSelect({
  choices,
  entry,
  onChange,
}: ContributionValueSelectProps) {
  const { lang, t } = useI18nLangContext(resourceNameI18nContext);
  const { t: label } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const armorTypes = useArmorTypeOptions();
  const weaponTypes = useWeaponTypeOptions();
  const alignments = useCreatureAlignmentOptions();
  const sizes = useCreatureSizeOptions();
  if (entry.target === "alignment") {
    return (
      <Select.Enum
        size="xs"
        minW={0}
        options={alignments}
        value={entry.value}
        onValueChange={(value) => onChange({ ...entry, value })}
      />
    );
  }
  if (entry.target === "size" || entry.target === "carrying_capacity.size") {
    return (
      <Select.Enum
        size="xs"
        minW={0}
        options={sizeContributionOptions(entry, sizes)}
        value={entry.value}
        onValueChange={(value) => {
          const next = benefitContributionSchema.parse({ ...entry, value });
          if (next.target === "size" || next.target === "carrying_capacity.size") onChange(next);
        }}
      />
    );
  }
  const options =
    entry.target === "proficiencies.armor_types"
      ? armorTypes
      : entry.target === "proficiencies.weapon_types"
        ? weaponTypes
        : resources
            .filter(({ kind }) => kind === kinds[entry.target])
            .map(({ id, name }) => ({ label: name[lang] || t("name.missing"), value: id }))
            .sort((a, b) => a.label.localeCompare(b.label, lang));

  const change = (value: string) => {
    if (entry.target === "proficiencies.armor_types") {
      onChange({ ...entry, value: armorTypeSchema.parse(value) });
    } else if (entry.target === "proficiencies.weapon_types") {
      onChange({ ...entry, value: weaponTypeSchema.parse(value) });
    } else if (entry.target === "damage_defenses" || entry.target === "condition_defenses") {
      onChange({ ...entry, except: undefined, value });
    } else {
      onChange({ ...entry, value });
    }
  };

  const refs =
    entry.target === "proficiencies.armor_types" || entry.target === "proficiencies.weapon_types"
      ? []
      : choiceReferences(choices, "resource", kinds[entry.target]);
  if (
    entry.target !== "proficiencies.armor_types" &&
    entry.target !== "proficiencies.weapon_types"
  ) {
    const defense = entry.target === "damage_defenses" || entry.target === "condition_defenses";
    const excluded = "except" in entry ? (entry.except ?? []) : [];
    return (
      <>
        <BenefitResourceSearch
          label={entry.target}
          options={[
            ...(defense ? [{ label: label("all"), value: "all" }] : []),
            ...refs.map((value) => ({ label: value, value })),
            ...options,
          ]}
          value={entry.value}
          onChange={change}
        />
        {defense && entry.value === "all" && (
          <GridItem colSpan={2}>
            <Search
              aria-label={label("except")}
              emptyLabel={label("empty")}
              multiple
              onFilter={(item, query) =>
                normalizeString(item.label).includes(normalizeString(query))
              }
              onValueChange={(except) => onChange({ ...entry, except })}
              options={options}
              placeholder={
                excluded.length
                  ? `${label("except")}: ${options
                      .filter((o) => excluded.includes(o.value))
                      .map((o) => o.label)
                      .join(", ")}`
                  : label("except")
              }
              size="xs"
              value={excluded}
              withinDialog
            />
          </GridItem>
        )}
      </>
    );
  }

  return (
    <Select.Enum
      size="xs"
      options={options}
      aria-label={entry.target}
      aria-invalid={!entry.value}
      value={entry.value}
      onValueChange={change}
    />
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  all: { en: "All", it: "Tutti" },
  empty: { en: "No results", it: "Nessun risultato" },
  except: { en: "Excluded", it: "Esclusi" },
};
