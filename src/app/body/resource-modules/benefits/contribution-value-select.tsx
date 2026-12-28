import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { BenefitContribution } from "~/models/character-sheets/benefit";
import {
  choiceReferences,
  resourceTargets as kinds,
} from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { resourceNameI18nContext } from "~/models/resources/resource";
import { armorTypeSchema, useArmorTypeOptions } from "~/models/types/armor-type";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { weaponTypeSchema, useWeaponTypeOptions } from "~/models/types/weapon-type";
import Select from "~/ui/select";
import BenefitResourceSearch from "./benefit-resource-search";

//------------------------------------------------------------------------------
// Contribution Value Select Props
//------------------------------------------------------------------------------

type ContributionValueSelectProps = {
  choices: Choice[];
  entry: Extract<BenefitContribution, { value: string }>;
  onChange: (next: Extract<BenefitContribution, { value: string }>) => void;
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
  if (entry.target === "size") {
    return (
      <Select.Enum
        size="xs"
        minW={0}
        options={sizes}
        value={entry.value}
        onValueChange={(value) => onChange({ ...entry, value })}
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
    return (
      <BenefitResourceSearch
        label={entry.target}
        options={[...refs.map((value) => ({ label: value, value })), ...options]}
        value={entry.value}
        onChange={change}
      />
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
