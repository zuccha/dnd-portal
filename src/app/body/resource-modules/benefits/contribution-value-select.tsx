import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type {
  DefenseContribution,
  ProficiencyContribution,
  TraitContribution,
} from "~/models/character-sheets/character-sheet";
import { resourceNameI18nContext } from "~/models/resources/resource";
import { armorTypeSchema, useArmorTypeOptions } from "~/models/types/armor-type";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { weaponTypeSchema, useWeaponTypeOptions } from "~/models/types/weapon-type";
import Select from "~/ui/select";

//------------------------------------------------------------------------------
// Contribution Value Select Props
//------------------------------------------------------------------------------

type ContributionValueSelectProps = {
  entry: DefenseContribution | ProficiencyContribution | TraitContribution;
  onChange: (next: DefenseContribution | ProficiencyContribution | TraitContribution) => void;
};

//------------------------------------------------------------------------------
// Contribution Value Select
//------------------------------------------------------------------------------

export default function ContributionValueSelect({ entry, onChange }: ContributionValueSelectProps) {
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

  const selectOptions = [
    { label: "—", value: "" },
    ...(entry.value && !options.some(({ value }) => value === entry.value)
      ? [{ label: entry.value, value: entry.value }]
      : []),
    ...options,
  ];
  return (
    <Select.Enum
      size="xs"
      options={selectOptions}
      aria-label={entry.target}
      aria-invalid={!entry.value}
      value={entry.value}
      onValueChange={change}
    />
  );
}

//------------------------------------------------------------------------------
// Resource Kinds
//------------------------------------------------------------------------------

const kinds = {
  "condition_defenses": "creature_condition",
  "damage_defenses": "damage_type",
  "proficiencies.armor_ids": "armor",
  "proficiencies.language_ids": "language",
  "proficiencies.tool_ids": "tool",
  "proficiencies.weapon_ids": "weapon",
} as const;
