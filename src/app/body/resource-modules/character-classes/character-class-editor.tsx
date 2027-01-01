import { HStack, Text } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { EquipmentBundle } from "~/models/other/equipment-bundle";
import type { CharacterClass } from "~/models/resources/character-classes/character-class";
import { type CharacterClassFormData } from "~/models/resources/character-classes/character-class-form";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { armorStore } from "~/models/resources/equipment/armors/armor-store";
import { toolStore } from "~/models/resources/equipment/tools/tool-store";
import { weaponStore } from "~/models/resources/equipment/weapons/weapon-store";
import { spellStore } from "~/models/resources/spells/spell-store";
import { useArmorTypeOptions } from "~/models/types/armor-type";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";
import { useDieTypeOptions } from "~/models/types/die-type";
import { useWeaponTypeOptions } from "~/models/types/weapon-type";
import Field from "~/ui/field";
import IconButton from "~/ui/icon-button";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createFeatureEntriesField,
  createInputField,
  createMultipleSelectEnumField,
  createMultipleSelectIdsField,
  createNumberInputField,
  createResourceSearchField,
  createSelectEnumField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";
import WeaponFilterEditor from "../weapon-filter-editor";
import StartingEquipmentEditor from "./starting-equipment-editor";

const { useRelatedEntries: useCharacterClassRelatedEntries } = characterClassStore;
const { useRelatedIds: useCharacterClassRelatedIds } = characterClassStore;

//------------------------------------------------------------------------------
// Character Class Editor
//------------------------------------------------------------------------------

export type CharacterClassEditorProps = {
  resource: CharacterClass;
  sourceId: string;
};

export function createCharacterClassEditor(form: Form<CharacterClassFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Abbreviation Field
  //----------------------------------------------------------------------------

  const AbbreviationField = createInputField({
    i18nContext: {
      label: { en: "Abbr.", it: "Abbr." },
      placeholder: { en: "None", it: "Nessuna" },
    },
    translatable: true,
    useField: form.createUseField("abbreviation"),
  });

  //----------------------------------------------------------------------------
  // Feature Entries
  //----------------------------------------------------------------------------

  const FeatureEntriesField = createFeatureEntriesField({
    i18nContext: { label: { en: "Features", it: "Privilegi" } },
    useField: form.createUseField("feature_entries"),
  });

  //----------------------------------------------------------------------------
  // Armor Proficiencies Field
  //----------------------------------------------------------------------------

  const ArmorProficienciesField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Armor Training",
        it: "Competenze nelle Armature",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("armor_proficiencies"),
    useOptions: useArmorTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Armor Proficiency IDs Field
  //----------------------------------------------------------------------------
  const ArmorProficiencyIdsField = createResourceSearchField({
    i18nContext: {
      label: { en: "Specific Armor", it: "Armature Specifiche" },
      placeholder: { en: "Search armor", it: "Cerca armatura" },
    },
    useField: form.createUseField("armor_proficiency_ids"),
    useOptions: armorStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // HP Die Field
  //----------------------------------------------------------------------------

  const HpDieField = createSelectEnumField({
    i18nContext: {
      label: {
        en: "Hit Point Die",
        it: "Dado Vita",
      },
    },
    useField: form.createUseField("hit_point_die"),
    useOptions: useDieTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Primary Abilities Field
  //----------------------------------------------------------------------------

  const PrimaryAbilitiesField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Primary Abilities",
        it: "Caratteristiche Primarie",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("primary_abilities"),
    useOptions: useCreatureAbilityOptions,
  });

  //----------------------------------------------------------------------------
  // Saving Throw Proficiencies Field
  //----------------------------------------------------------------------------

  const SavingThrowProficienciesField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Saving Throw Proficiencies",
        it: "Competenze nei Tiri Salvezza",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("saving_throw_proficiencies"),
    useOptions: useCreatureAbilityOptions,
  });

  //----------------------------------------------------------------------------
  // Skill Proficiencies Pool Field
  //----------------------------------------------------------------------------

  const SkillProficienciesPoolField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Skill Proficiencies",
        it: "Competenze nelle Abilità",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("skill_proficiencies_pool"),
    useOptions: useCreatureSkillOptions,
  });

  //----------------------------------------------------------------------------
  // Skill Proficiencies Pool Quantity Field
  //----------------------------------------------------------------------------

  const SkillProficienciesPoolQuantityField = createNumberInputField({
    i18nContext: {
      label: {
        en: "Quantity",
        it: "Quantità",
      },
    },
    useField: form.createUseField("skill_proficiencies_pool_quantity"),
  });

  //----------------------------------------------------------------------------
  // Spell Ids
  //----------------------------------------------------------------------------

  const SpellIdsField = createResourceSearchField({
    i18nContext: {
      label: {
        en: "Spells",
        it: "Incantesimi",
      },
      placeholder: {
        en: "Search spell",
        it: "Cerca incantesimo",
      },
    },
    useField: form.createUseField("spell_ids"),
    useOptions: spellStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Starting Equipment Extra
  //----------------------------------------------------------------------------

  const useStartingEquipment = form.createUseField("starting_equipment");

  function StartingEquipmentField({
    sourceId,
    defaultValue,
  }: {
    sourceId: string;
    defaultValue: EquipmentBundle[][];
  }) {
    const { error, ...rest } = useStartingEquipment(defaultValue);
    const { t } = useI18nLangContext(i18nContext);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("starting_equipment.label")}>
        <StartingEquipmentEditor sourceId={sourceId} w="full" {...rest} />
      </Field>
    );
  }

  //----------------------------------------------------------------------------
  // Tool Proficiency Ids Field
  //----------------------------------------------------------------------------

  const ToolProficiencyIdsField = createMultipleSelectIdsField({
    i18nContext: {
      label: {
        en: "Tool Proficiencies",
        it: "Competenza negli Strumenti",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("tool_proficiency_ids"),
    useOptions: toolStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Weapon Proficiencies Field
  //----------------------------------------------------------------------------

  const WeaponProficienciesField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Weapon Proficiencies",
        it: "Competenze nelle Armi",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("weapon_proficiencies"),
    useOptions: useWeaponTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Weapon Proficiency IDs Field
  //----------------------------------------------------------------------------
  const WeaponProficiencyIdsField = createResourceSearchField({
    i18nContext: {
      label: { en: "Specific Weapons", it: "Armi Specifiche" },
      placeholder: { en: "Search weapon", it: "Cerca arma" },
    },
    useField: form.createUseField("weapon_proficiency_ids"),
    useOptions: weaponStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Weapon Proficiency Filters Field
  //----------------------------------------------------------------------------
  const useFilters = form.createUseField("weapon_proficiency_filters");
  function WeaponProficiencyFiltersField({
    defaultValue,
  }: {
    defaultValue: CharacterClass["weapon_proficiency_filters"];
  }) {
    const { value, onValueChange, error } = useFilters(defaultValue);
    const { t } = useI18nLangContext(i18nContext);
    return (
      <Field
        error={error ? t(error) : undefined}
        label={
          <HStack position="relative" pe={8}>
            {t("filters")}
            <IconButton
              Icon={PlusIcon}
              position="absolute"
              insetEnd={0}
              size="xs"
              variant="ghost"
              label={t("add")}
              onClick={() =>
                onValueChange([...value, { category: "martial", properties_any: ["light"] }])
              }
            />
          </HStack>
        }
      >
        {value.length === 0 && (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        )}
        {value.map((filter, index) => (
          <HStack key={index} w="full">
            <WeaponFilterEditor
              value={filter}
              onChange={(next) => onValueChange(value.map((v, i) => (i === index ? next : v)))}
            />
            <IconButton
              Icon={XIcon}
              label={t("remove")}
              size="xs"
              variant="ghost"
              onClick={() => onValueChange(value.filter((_, i) => i !== index))}
            />
          </HStack>
        ))}
      </Field>
    );
  }

  //----------------------------------------------------------------------------
  // Character Class Editor
  //----------------------------------------------------------------------------

  return function CharacterClassEditor({ resource, sourceId }: CharacterClassEditorProps) {
    const { lang } = useResourceEditorLang();
    const featureEntries = useCharacterClassRelatedEntries(resource.id, "features");
    const spellIds = useCharacterClassRelatedIds(resource.id, "spells");

    return (
      <ResourceEditor resource={resource}>
        <HStack gap={4} w="full">
          <AbbreviationField defaultValue={resource.abbreviation[lang] ?? ""} maxW="8em" />
          <PrimaryAbilitiesField defaultValue={resource.primary_abilities} />
          <HpDieField defaultValue={resource.hit_point_die} maxW="10em" />
        </HStack>

        <SavingThrowProficienciesField defaultValue={resource.saving_throw_proficiencies} />

        <HStack gap={4} w="full">
          <SkillProficienciesPoolField defaultValue={resource.skill_proficiencies_pool} />

          <SkillProficienciesPoolQuantityField
            defaultValue={resource.skill_proficiencies_pool_quantity}
            maxW="6em"
          />
        </HStack>

        <HStack align="start" gap={2} w="full">
          <WeaponProficienciesField defaultValue={resource.weapon_proficiencies} />
          <WeaponProficiencyIdsField
            defaultValue={resource.weapon_proficiency_ids}
            sourceId={sourceId}
          />
        </HStack>

        <WeaponProficiencyFiltersField defaultValue={resource.weapon_proficiency_filters} />

        <HStack align="start" gap={2} w="full">
          <ArmorProficienciesField defaultValue={resource.armor_proficiencies} />
          <ArmorProficiencyIdsField
            defaultValue={resource.armor_proficiency_ids}
            sourceId={sourceId}
          />
        </HStack>

        <ToolProficiencyIdsField defaultValue={resource.tool_proficiency_ids} sourceId={sourceId} />

        <StartingEquipmentField defaultValue={resource.starting_equipment} sourceId={sourceId} />

        <SpellIdsField defaultValue={spellIds} sourceId={sourceId} w="full" />

        <FeatureEntriesField defaultValue={featureEntries} sourceId={sourceId} w="full" />
      </ResourceEditor>
    );
  };
}

//----------------------------------------------------------------------------
// I18n Context
//----------------------------------------------------------------------------

const i18nContext = {
  "add": { en: "Add filter", it: "Aggiungi filtro" },
  "empty": { en: "No filters defined.", it: "Nessun filtro definito." },
  "filters": { en: "Weapon Proficiency Filters", it: "Filtri di Competenza nelle Armi" },
  "remove": { en: "Remove filter", it: "Rimuovi filtro" },
  "starting_equipment.label": {
    en: "Starting Equipment",
    it: "Equipaggiamento Iniziale",
  },
};
