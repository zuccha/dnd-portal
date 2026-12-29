import { HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { proficiencyText } from "~/models/character-sheets/contributions/proficiencies";
import { armorTypes } from "~/models/types/armor-type";
import type { Palette } from "~/utils/palette";
import ProficiencyList from "./proficiency-list";
import ProficiencySection from "./proficiency-section";
import SkillRow from "./skill-row";

//------------------------------------------------------------------------------
// Armor Proficiencies Box Props
//------------------------------------------------------------------------------

type ArmorProficienciesBoxProps = {
  onEdit: () => void;
  palette: Palette;
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Armor Proficiencies Box
//------------------------------------------------------------------------------

export default function ArmorProficienciesBox({
  onEdit,
  palette,
  proficiencies,
}: ArmorProficienciesBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const extra = proficiencies.armor_text
    .map(({ value }) => proficiencyText(value, lang))
    .filter(Boolean)
    .join(", ");
  const resources = proficiencies.armors;
  const trained = proficiencies.armor_types;

  return (
    <ProficiencySection onEdit={onEdit} palette={palette} title={t("armor")}>
      <VStack gap={1.5} px={2.5} py={1.5}>
        <HStack justify="center" wrap="wrap" columnGap={3} rowGap={1}>
          {armorTypes.map((type) => (
            <SkillRow
              key={type}
              label={t(type)}
              palette={palette}
              proficiency={trained.some(({ value }) => value === type) ? 1 : 0}
            />
          ))}
        </HStack>
        {(extra || resources.length > 0) && (
          <Text fontSize="sm" textAlign="center">
            {extra}
            {extra && resources.length > 0 && ", "}
            {resources.length > 0 && <ProficiencyList entries={resources} />}
          </Text>
        )}
      </VStack>
    </ProficiencySection>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  armor: { en: "Armor", it: "Armature" },
  heavy: { en: "Heavy", it: "Pesanti" },
  light: { en: "Light", it: "Leggere" },
  medium: { en: "Medium", it: "Medie" },
  shield: { en: "Shields", it: "Scudi" },
};
