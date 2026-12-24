import { HStack, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { creatureFamilyStore } from "~/models/resources/creature-families/creature-family-store";
import { creatureTagStore } from "~/models/resources/creature-tags/creature-tag-store";
import { type Creature } from "~/models/resources/creatures/creature";
import type { CreatureFormData } from "~/models/resources/creatures/creature-form";
import {
  createSpecificCreatureLanguages,
  type CreatureLanguageGroup,
  type CreatureLanguages,
} from "~/models/resources/creatures/creature-languages";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import { languageStore } from "~/models/resources/languages/language-store";
import { useCreatureAbilityOptions } from "~/models/types/creature-ability";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import {
  type CreatureChallengeRating,
  inferCreatureExp,
  inferCreatureLairExp,
  inferCreaturePb,
  parseCreatureChallengeRating,
  stringifyCreatureChallengeRating,
  useCreatureChallengeRatingOptions,
} from "~/models/types/creature-challenge-rating";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { useCreatureSkillOptions } from "~/models/types/creature-skill";
import { useCreatureTypeOptions } from "~/models/types/creature-type";
import { useLanguageScopeOptions } from "~/models/types/language-scope";
import { useSummonerLanguageModeOptions } from "~/models/types/summoner-language-mode";
import CaptionInput from "~/ui/caption-input";
import Field from "~/ui/field";
import Icon from "~/ui/icon";
import NumberInput from "~/ui/number-input";
import Select from "~/ui/select";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createDistanceInputField,
  createEquipmentBundleField,
  createInputField,
  createLargeSwitchField,
  createMultipleSelectEnumField,
  createMultipleSelectIdsField,
  createNumberInputField,
  createResourceSearchField,
  createSingleResourceField,
  createSelectEnumField,
  createSwitchField,
  createTextareaField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";
import ResourceSearch from "../resource-search";

//------------------------------------------------------------------------------
// Creature Condition Options
//------------------------------------------------------------------------------

const useCreatureConditionOptions = creatureConditionStore.useResourceOptions;
const useLanguageOptions = languageStore.useResourceOptions;

//------------------------------------------------------------------------------
// Create Creature Editor
//------------------------------------------------------------------------------

export type CreatureEditorProps = {
  resource: Creature;
  sourceId: string;
};

export function createCreatureEditor(form: Form<CreatureFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //------------------------------------------------------------------------------
  // Abilities
  //------------------------------------------------------------------------------

  const AbilityChaField = createNumberInputField({
    i18nContext: { label: { en: "Charisma", it: "Carisma" } },
    useField: form.createUseField("ability_cha"),
  });

  const AbilityConField = createNumberInputField({
    i18nContext: { label: { en: "Constitution", it: "Costituzione" } },
    useField: form.createUseField("ability_con"),
  });

  const AbilityDexField = createNumberInputField({
    i18nContext: { label: { en: "Dexterity", it: "Destrezza" } },
    useField: form.createUseField("ability_dex"),
  });

  const AbilityIntField = createNumberInputField({
    i18nContext: { label: { en: "Intelligence", it: "Intelligenza" } },
    useField: form.createUseField("ability_int"),
  });

  const AbilityStrField = createNumberInputField({
    i18nContext: { label: { en: "Strength", it: "Forza" } },
    useField: form.createUseField("ability_str"),
  });

  const AbilityWisField = createNumberInputField({
    i18nContext: { label: { en: "Wisdom", it: "Saggezza" } },
    useField: form.createUseField("ability_wis"),
  });

  //----------------------------------------------------------------------------
  // AC
  //----------------------------------------------------------------------------

  const ACField = createNumberInputField({
    i18nContext: { label: { en: "Armor Class", it: "Classe Armatura" } },
    useField: form.createUseField("armor_class"),
  });

  const HasNaturalArmorField = createLargeSwitchField({
    i18nContext: { label: { en: "Natural Armor", it: "Armatura Naturale" } },
    useField: form.createUseField("has_natural_armor"),
  });

  const useSummonedFromSpellField = form.createUseField("is_summoned_from_spell");

  const SummonedFromSpellField = createSwitchField({
    i18nContext: {
      label: { en: "Summoned", it: "Evocato" },
    },
    useField: useSummonedFromSpellField,
  });

  const ArmorClassAddsSpellLevelField = createSwitchField({
    i18nContext: {
      label: {
        en: "Add spell level to armor class",
        it: "Aggiungi il livello dell'incantesimo alla classe armatura",
      },
    },
    useField: form.createUseField("adds_spell_level_to_armor_class"),
  });

  const AdditionalHpPerLevelField = createNumberInputField({
    i18nContext: {
      label: { en: "HP per level", it: "PF per livello" },
    },
    inputProps: { min: 0 },
    useField: form.createUseField("additional_hp_per_level"),
  });

  const AdditionalHpStartingFromLevelField = createNumberInputField({
    i18nContext: {
      label: {
        en: "From level",
        it: "Dal livello",
      },
    },
    inputProps: { min: 0 },
    useField: form.createUseField("additional_hp_starting_from_level"),
  });

  const SummonerLanguageModeField = createSelectEnumField({
    i18nContext: { label: { en: "", it: "" } },
    useField: form.createUseField("summoner_language_mode"),
    useOptions: useSummonerLanguageModeOptions,
  });

  //----------------------------------------------------------------------------
  // Alignment
  //----------------------------------------------------------------------------

  const AlignmentField = createSelectEnumField({
    i18nContext: { label: { en: "Alignment", it: "Allineamento" } },
    useField: form.createUseField("alignment"),
    useOptions: useCreatureAlignmentOptions,
  });

  //----------------------------------------------------------------------------
  // Conditions
  //----------------------------------------------------------------------------

  const ConditionImmunitiesField = createResourceSearchField({
    hideFilter: true,
    hideSelectedTags: true,
    i18nContext: {
      label: {
        en: "Condition Immunities",
        it: "Immunità alle Condizioni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("condition_immunity_ids"),
    useOptions: useCreatureConditionOptions,
  });

  const ConditionResistancesField = createResourceSearchField({
    hideFilter: true,
    hideSelectedTags: true,
    i18nContext: {
      label: {
        en: "Condition Resistances",
        it: "Resistenze alle Condizioni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("condition_resistance_ids"),
    useOptions: useCreatureConditionOptions,
  });

  const ConditionVulnerabilitiesField = createResourceSearchField({
    hideFilter: true,
    hideSelectedTags: true,
    i18nContext: {
      label: {
        en: "Condition Vulnerabilities",
        it: "Vulnerabilità alle Condizioni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("condition_vulnerability_ids"),
    useOptions: useCreatureConditionOptions,
  });

  //----------------------------------------------------------------------------
  // CR
  //----------------------------------------------------------------------------

  const useCRField = form.createUseField("challenge_rating");
  const useExpField = form.createUseField("experience_points");
  const useLairExpField = form.createUseField("lair_experience_points");
  const usePBField = form.createUseField("proficiency_bonus");

  const crI18nContext = {
    label: { en: "Challenge Rating", it: "Grado Sfida" },
  };

  function CRField({
    defaultValue,
    resource,
  }: {
    defaultValue: CreatureChallengeRating;
    resource: Creature;
  }) {
    const options = useCreatureChallengeRatingOptions();
    const { error, onValueChange, ...field } = useCRField(defaultValue);
    const expField = useExpField(resource.experience_points);
    const lairExpField = useLairExpField(resource.lair_experience_points);
    const pbField = usePBField(resource.proficiency_bonus);
    const { t } = useI18nLangContext(crI18nContext);
    const message = error ? t(error) : undefined;

    return (
      <Field error={message} label={t("label")}>
        <Select
          options={options}
          parse={parseCreatureChallengeRating}
          stringify={stringifyCreatureChallengeRating}
          withinDialog
          {...field}
          onValueChange={(cr) => {
            onValueChange(cr);
            expField.onValueChange(inferCreatureExp(cr));
            lairExpField.onValueChange(inferCreatureLairExp(cr));
            pbField.onValueChange(inferCreaturePb(cr));
          }}
        />
      </Field>
    );
  }

  const PBField = createNumberInputField({
    i18nContext: { label: { en: "PB", it: "BC" } },
    inputProps: { min: 0 },
    useField: usePBField,
  });

  const ExpField = createNumberInputField({
    i18nContext: { label: { en: "XP", it: "PE" } },
    inputProps: { min: 0 },
    useField: useExpField,
  });

  const LairExpField = createNumberInputField({
    i18nContext: { label: { en: "Lair XP", it: "PE Tana" } },
    inputProps: { min: 0 },
    useField: useLairExpField,
  });

  //----------------------------------------------------------------------------
  // Damages
  //----------------------------------------------------------------------------

  const DamageImmunitiesField = createMultipleSelectIdsField({
    i18nContext: {
      label: {
        en: "Damage Immunities",
        it: "Immunità ai Danni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("damage_immunities"),
    useOptions: damageTypeStore.useResourceOptions,
  });

  const DamageResistancesField = createMultipleSelectIdsField({
    i18nContext: {
      label: {
        en: "Damage Resistances",
        it: "Resistenze ai Danni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("damage_resistances"),
    useOptions: damageTypeStore.useResourceOptions,
  });

  const DamageVulnerabilitiesField = createMultipleSelectIdsField({
    i18nContext: {
      label: {
        en: "Damage Vulnerabilities",
        it: "Vulnerabilità ai Danni",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("damage_vulnerabilities"),
    useOptions: damageTypeStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Gear
  //----------------------------------------------------------------------------

  const GearField = createEquipmentBundleField({
    i18nContext: { label: { en: "Gear", it: "Attrezzatura" } },
    useField: form.createUseField("gear"),
  });

  //----------------------------------------------------------------------------
  // HP
  //----------------------------------------------------------------------------

  const HPField = createNumberInputField({
    i18nContext: { label: { en: "HP", it: "PF" } },
    useField: form.createUseField("hit_points"),
  });

  const HPFormulaField = createInputField({
    i18nContext: {
      label: { en: "HP Formula", it: "Formula PF" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("hit_points_formula"),
  });

  //----------------------------------------------------------------------------
  // Initiative
  //----------------------------------------------------------------------------

  const InitiativeField = createNumberInputField({
    i18nContext: { label: { en: "Initiative", it: "Iniziativa" } },
    useField: form.createUseField("initiative"),
  });

  //----------------------------------------------------------------------------
  // Lair
  //----------------------------------------------------------------------------

  const useHasLairField = form.createUseField("has_lair");

  const HasLairField = createSwitchField({
    i18nContext: { label: { en: "Has Lair", it: "Ha una Tana" } },
    useField: useHasLairField,
  });

  //----------------------------------------------------------------------------
  // Language
  //----------------------------------------------------------------------------

  const useLanguagesField = form.createUseField("languages");

  function LanguagesField({
    defaultValue,
    telepathyRange,
  }: {
    defaultValue: CreatureLanguages;
    telepathyRange: number;
  }) {
    const { onValueChange, value } = useLanguagesField(defaultValue);
    const languageOptions = useLanguageOptions();
    const scopeOptions = useLanguageScopeOptions();
    const { t } = useI18nLangContext(languageFieldsI18nContext);

    function updateGroup(mode: "speaks" | "understands_only", group: CreatureLanguageGroup) {
      if (value.scope !== "specific") return;
      const otherMode = mode === "speaks" ? "understands_only" : "speaks";
      const otherGroup = value[otherMode];
      onValueChange({
        ...value,
        [mode]: group,
        [otherMode]: {
          ...otherGroup,
          language_ids: otherGroup.language_ids.filter((id) => !group.language_ids.includes(id)),
        },
      });
    }

    return (
      <VStack align="stretch" gap={3} w="full">
        <HStack align="flex-start" gap={4} w="full">
          <TelepathyRangeField defaultValue={telepathyRange} flex={1} minW={0} />
          <Field flex={1} label={t("languages")} minW={0}>
            <Select.Enum
              onValueChange={(scope) => {
                if (scope === value.scope) return;
                onValueChange(scope === "specific" ? createSpecificCreatureLanguages() : { scope });
              }}
              options={scopeOptions}
              value={value.scope}
              withinDialog
            />
          </Field>
        </HStack>
        {value.scope === "specific" && (
          <>
            <LanguageGroupField
              label={t("speaks")}
              onValueChange={(group) => updateGroup("speaks", group)}
              options={languageOptions}
              value={value.speaks}
            />
            <LanguageGroupField
              label={t("understands_only")}
              onValueChange={(group) => updateGroup("understands_only", group)}
              options={languageOptions}
              value={value.understands_only}
            />
          </>
        )}
      </VStack>
    );
  }

  //------------------------------------------------------------------------------
  // Language Group Field
  //------------------------------------------------------------------------------

  function LanguageGroupField({
    label,
    onValueChange,
    options,
    value,
  }: {
    label: string;
    onValueChange: (value: CreatureLanguageGroup) => void;
    options: ReturnType<typeof useLanguageOptions>;
    value: CreatureLanguageGroup;
  }) {
    const { t } = useI18nLangContext(languageFieldsI18nContext);

    return (
      <HStack align="flex-start" gap={2} w="full">
        <CaptionInput caption={label} flex={1} minW={0}>
          <ResourceSearch
            hideFilter
            onValueChange={(language_ids) => onValueChange({ ...value, language_ids })}
            options={options}
            value={value.language_ids}
            withinDialog
          />
        </CaptionInput>
        <HStack aria-hidden h={10}>
          <Icon Icon={PlusIcon} size="sm" />
        </HStack>
        <NumberInput
          flexShrink={0}
          inputProps={{ "aria-label": `${label}: ${t("additional")}` }}
          onValueChange={(count) =>
            onValueChange({ ...value, additional_count: Math.max(0, Math.trunc(count)) })
          }
          value={value.additional_count}
          w="6em"
        />
      </HStack>
    );
  }

  //------------------------------------------------------------------------------
  // Telepathy
  //------------------------------------------------------------------------------

  const TelepathyRangeField = createDistanceInputField({
    i18nContext: { label: { en: "Telepathy", it: "Telepatia" } },
    inputProps: { min: 0 },
    useField: form.createUseField("telepathy_range"),
  });

  //----------------------------------------------------------------------------
  // Legendary Actions Count
  //----------------------------------------------------------------------------

  const useLegendaryActionsCountField = form.createUseField("legendary_actions_count");

  const LegendaryActionsCountField = createNumberInputField({
    i18nContext: {
      label: { en: "Legendary Actions", it: "Azioni Leggendarie" },
    },
    inputProps: { min: 0 },
    useField: useLegendaryActionsCountField,
  });

  const useLairLegendaryActionsCountField = form.createUseField("lair_legendary_actions_count");

  const LairLegendaryActionsCountField = createNumberInputField({
    i18nContext: {
      label: { en: "...in Lair", it: "...nella Tana" },
    },
    inputProps: { min: 0 },
    useField: useLairLegendaryActionsCountField,
  });

  //----------------------------------------------------------------------------
  // Proficiencies
  //----------------------------------------------------------------------------

  const AbilityProficienciesField = createMultipleSelectEnumField({
    i18nContext: {
      label: {
        en: "Saving Throws Proficiencies",
        it: "Competenze Tiri Salvezza",
      },
      placeholder: {
        en: "None",
        it: "Nessuna",
      },
    },
    useField: form.createUseField("ability_proficiencies"),
    useOptions: useCreatureAbilityOptions,
  });

  const SkillProficienciesField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Skill Proficiencies", it: "Competenze nelle Abilità" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("skill_proficiencies"),
    useOptions: useCreatureSkillOptions,
  });

  const SkillExpertiseField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Skill Expertise", it: "Maestrie nelle Abilità" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("skill_expertise"),
    useOptions: useCreatureSkillOptions,
  });

  //----------------------------------------------------------------------------
  // Senses
  //----------------------------------------------------------------------------

  const BlindsightField = createDistanceInputField({
    i18nContext: { label: { en: "Blindsight", it: "Vista Cieca" } },
    inputProps: { min: 0 },
    useField: form.createUseField("blindsight"),
  });

  const DarkvisionField = createDistanceInputField({
    i18nContext: { label: { en: "Darkvision", it: "Scurovisione" } },
    inputProps: { min: 0 },
    useField: form.createUseField("darkvision"),
  });

  const TremorsenseField = createDistanceInputField({
    i18nContext: { label: { en: "Tremorsense", it: "Percezione Tellurica" } },
    inputProps: { min: 0 },
    useField: form.createUseField("tremorsense"),
  });

  const TruesightField = createDistanceInputField({
    i18nContext: { label: { en: "Truesight", it: "Vista Pura" } },
    inputProps: { min: 0 },
    useField: form.createUseField("truesight"),
  });

  //----------------------------------------------------------------------------
  // Size
  //----------------------------------------------------------------------------

  const SizesField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Sizes", it: "Taglie" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("sizes"),
    useOptions: useCreatureSizeOptions,
  });

  //----------------------------------------------------------------------------
  // Speed
  //----------------------------------------------------------------------------

  const SpeedBurrowField = createDistanceInputField({
    i18nContext: { label: { en: "Burrow", it: "Scavo" } },
    inputProps: { min: -1 },
    useField: form.createUseField("speed_burrow"),
  });

  const SpeedClimbField = createDistanceInputField({
    i18nContext: { label: { en: "Climb", it: "Scalare" } },
    inputProps: { min: -1 },
    useField: form.createUseField("speed_climb"),
  });

  const SpeedFlyField = createDistanceInputField({
    i18nContext: { label: { en: "Fly", it: "Volare" } },
    inputProps: { min: -1 },
    useField: form.createUseField("speed_fly"),
  });

  const HoverField = createSwitchField({
    i18nContext: { label: { en: "Hover", it: "Fluttuare" } },
    useField: form.createUseField("can_hover"),
  });

  const SpeedSwimField = createDistanceInputField({
    i18nContext: { label: { en: "Swim", it: "Nuotare" } },
    inputProps: { min: -1 },
    useField: form.createUseField("speed_swim"),
  });

  const SpeedWalkField = createDistanceInputField({
    i18nContext: { label: { en: "Speed", it: "Velocità" } },
    inputProps: { min: -1 },
    useField: form.createUseField("speed_walk"),
  });

  //----------------------------------------------------------------------------
  // Tag Ids
  //----------------------------------------------------------------------------

  const TagIdsField = createResourceSearchField({
    i18nContext: {
      label: { en: "Groups", it: "Group" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    useField: form.createUseField("tag_ids"),
    useOptions: creatureTagStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Text
  //----------------------------------------------------------------------------

  const ActionsField = createTextareaField({
    i18nContext: {
      label: { en: "Actions", it: "Azioni" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("actions"),
  });

  const BonusActionsField = createTextareaField({
    i18nContext: {
      label: { en: "Bonus Actions", it: "Azioni Bonus" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("bonus_actions"),
  });

  const LegendaryActionsField = createTextareaField({
    i18nContext: {
      label: { en: "", it: "" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("legendary_actions"),
  });

  const ReactionsField = createTextareaField({
    i18nContext: {
      label: { en: "Reactions", it: "Reazioni" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("reactions"),
  });

  const LairEffectsField = createTextareaField({
    i18nContext: {
      label: { en: "Lair Effects", it: "Effetti della Tana" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("lair_effects"),
  });

  const TraitsField = createTextareaField({
    i18nContext: {
      label: { en: "Traits", it: "Tratti" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("traits"),
  });

  //----------------------------------------------------------------------------
  // Type
  //----------------------------------------------------------------------------

  const TypeField = createSelectEnumField({
    i18nContext: { label: { en: "Type", it: "Tipo" } },
    useField: form.createUseField("type"),
    useOptions: useCreatureTypeOptions,
  });

  //----------------------------------------------------------------------------
  // Family
  //----------------------------------------------------------------------------

  const FamilyField = createSingleResourceField({
    i18nContext: {
      label: { en: "Family", it: "Famiglia" },
      placeholder: { en: "None", it: "Nessuna" },
    },
    useField: form.createUseField("family_id"),
    useOptions: creatureFamilyStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Creature Editor
  //----------------------------------------------------------------------------

  return function CreatureEditor({ resource, sourceId }: CreatureEditorProps) {
    const { lang } = useResourceEditorLang();
    const { value: summonedFromSpell } = useSummonedFromSpellField(resource.is_summoned_from_spell);
    const { value: hasLair } = useHasLairField(resource.has_lair);
    const { value: legendaryActionsCount } = useLegendaryActionsCountField(
      resource.legendary_actions_count,
    );
    const { value: lairLegendaryActionsCount } = useLairLegendaryActionsCountField(
      resource.lair_legendary_actions_count,
    );

    return (
      <ResourceEditor resource={resource}>
        {/* Type and Basic Stats */}
        <HStack align="flex-start" gap={4} w="full">
          <TypeField defaultValue={resource.type} />
          <SizesField defaultValue={resource.sizes} />
          <AlignmentField defaultValue={resource.alignment} />
        </HStack>

        <HStack align="flex-start" gap={4} w="full">
          <FamilyField defaultValue={resource.family_id} flex={1} sourceId={sourceId} />

          {/* Tags */}
          <TagIdsField defaultValue={resource.tag_ids} flex={1} sourceId={sourceId} />
        </HStack>

        <HStack align="flex-start" gap={4} w="full">
          <HasLairField defaultValue={resource.has_lair} />
          <SummonedFromSpellField defaultValue={resource.is_summoned_from_spell} />
        </HStack>

        {/* AC */}
        <VStack align="stretch" gap={2} w="full">
          <HStack align="stretch" gap={4} w="full">
            <ACField defaultValue={resource.armor_class} flex={1} />
            <HasNaturalArmorField defaultValue={resource.has_natural_armor} w="12em" />
          </HStack>
          <ArmorClassAddsSpellLevelField
            defaultValue={resource.adds_spell_level_to_armor_class}
            hidden={!summonedFromSpell}
          />
        </VStack>

        <HStack align="flex-start" gap={4} hidden={summonedFromSpell} w="full">
          <HPField defaultValue={resource.hit_points} />
          <HPFormulaField defaultValue={resource.hit_points_formula} />
        </HStack>

        <VStack align="stretch" gap={4} hidden={!summonedFromSpell} w="full">
          <HStack align="flex-start" gap={4} w="full">
            <HPField defaultValue={resource.hit_points} />
            <AdditionalHpPerLevelField defaultValue={resource.additional_hp_per_level} />
            <AdditionalHpStartingFromLevelField
              defaultValue={resource.additional_hp_starting_from_level}
            />
          </HStack>
        </VStack>

        {/* CR, Initiative, and Speed */}
        <HStack align="flex-start" gap={4} hidden={summonedFromSpell} w="full">
          <CRField defaultValue={resource.challenge_rating} resource={resource} />
          <PBField defaultValue={resource.proficiency_bonus} />
          <ExpField defaultValue={resource.experience_points} />
          <LairExpField defaultValue={resource.lair_experience_points} hidden={!hasLair} />
        </HStack>

        <HStack align="flex-start" gap={4} w="full">
          <InitiativeField defaultValue={resource.initiative} />
          <SpeedWalkField defaultValue={resource.speed_walk ?? 0} />
        </HStack>

        {/* Speed */}
        <HStack align="flex-start" gap={4} w="full" wrap="wrap">
          <HStack flex={1}>
            <SpeedFlyField defaultValue={resource.speed_fly ?? 0} />
            <SpeedSwimField defaultValue={resource.speed_swim ?? 0} />
          </HStack>
          <HStack flex={1}>
            <SpeedClimbField defaultValue={resource.speed_climb ?? 0} />
            <SpeedBurrowField defaultValue={resource.speed_burrow ?? 0} />
          </HStack>
        </HStack>

        <HoverField defaultValue={resource.can_hover ?? false} />

        {/* Ability Scores */}
        <HStack align="flex-start" gap={4} w="full" wrap="wrap">
          <HStack flex={1}>
            <AbilityStrField defaultValue={resource.ability_str} />
            <AbilityDexField defaultValue={resource.ability_dex} />
            <AbilityConField defaultValue={resource.ability_con} />
          </HStack>
          <HStack flex={1}>
            <AbilityIntField defaultValue={resource.ability_int} />
            <AbilityWisField defaultValue={resource.ability_wis} />
            <AbilityChaField defaultValue={resource.ability_cha} />
          </HStack>
        </HStack>

        {/* Proficiencies */}
        <HStack align="flex-start" gap={4} w="full">
          <AbilityProficienciesField defaultValue={resource.ability_proficiencies} />
          <SkillProficienciesField defaultValue={resource.skill_proficiencies} />
          <SkillExpertiseField defaultValue={resource.skill_expertise} />
        </HStack>

        {/* Damage Interactions */}
        <HStack align="flex-start" gap={4} w="full">
          <DamageImmunitiesField defaultValue={resource.damage_immunities} sourceId={sourceId} />
          <DamageResistancesField defaultValue={resource.damage_resistances} sourceId={sourceId} />
          <DamageVulnerabilitiesField
            defaultValue={resource.damage_vulnerabilities}
            sourceId={sourceId}
          />
        </HStack>

        {/* Condition Interactions */}
        <HStack align="flex-start" gap={4} w="full">
          <ConditionImmunitiesField
            defaultValue={resource.condition_immunity_ids}
            sourceId={sourceId}
          />
          <ConditionResistancesField
            defaultValue={resource.condition_resistance_ids}
            sourceId={sourceId}
          />
          <ConditionVulnerabilitiesField
            defaultValue={resource.condition_vulnerability_ids}
            sourceId={sourceId}
          />
        </HStack>

        {/* Senses */}
        <HStack align="flex-start" gap={4} w="full" wrap="wrap">
          <HStack flex={1}>
            <BlindsightField defaultValue={resource.blindsight} />
            <DarkvisionField defaultValue={resource.darkvision} />
          </HStack>
          <HStack flex={1}>
            <TremorsenseField defaultValue={resource.tremorsense} />
            <TruesightField defaultValue={resource.truesight} />
          </HStack>
        </HStack>

        {/* Perception and Language */}
        <LanguagesField
          defaultValue={resource.languages}
          telepathyRange={resource.telepathy_range}
        />

        <SummonerLanguageModeField
          defaultValue={resource.summoner_language_mode}
          hidden={!summonedFromSpell}
          mt={-1}
        />

        {/* Gear */}
        <GearField defaultValue={resource.gear} sourceId={sourceId} w="full" />

        {/* Actions and Traits */}
        <TraitsField defaultValue={resource.traits[lang] ?? ""} />
        <ActionsField defaultValue={resource.actions[lang] ?? ""} />
        <BonusActionsField defaultValue={resource.bonus_actions[lang] ?? ""} />
        <ReactionsField defaultValue={resource.reactions[lang] ?? ""} />
        <VStack gap={2} w="full">
          <HStack align="flex-start" gap={4} w="full">
            <LegendaryActionsCountField defaultValue={resource.legendary_actions_count} />
            <LairLegendaryActionsCountField
              defaultValue={resource.lair_legendary_actions_count}
              hidden={!hasLair}
            />
          </HStack>
          <LegendaryActionsField
            defaultValue={resource.legendary_actions[lang] ?? ""}
            hidden={!legendaryActionsCount && !(hasLair && lairLegendaryActionsCount)}
          />
        </VStack>
        <LairEffectsField defaultValue={resource.lair_effects[lang] ?? ""} hidden={!hasLair} />
      </ResourceEditor>
    );
  };
}

//------------------------------------------------------------------------------
// Language Fields I18n Context
//------------------------------------------------------------------------------

const languageFieldsI18nContext = {
  additional: { en: "Additional", it: "Aggiuntive" },
  languages: { en: "Languages", it: "Lingue" },
  speaks: { en: "Speaks", it: "Parla" },
  understands_only: { en: "Only understands", it: "Comprende soltanto" },
};
