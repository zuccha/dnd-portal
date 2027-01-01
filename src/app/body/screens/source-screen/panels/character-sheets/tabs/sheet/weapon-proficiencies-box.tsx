import { HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useFormatWeaponFilter } from "~/models/resources/equipment/weapons/weapon-filter";
import { weaponTypes } from "~/models/types/weapon-type";
import type { Palette } from "~/utils/palette";
import ProficiencyList from "./proficiency-list";
import ProficiencySection from "./proficiency-section";
import SkillRow from "./skill-row";

//------------------------------------------------------------------------------
// Weapon Proficiencies Box Props
//------------------------------------------------------------------------------

type WeaponProficienciesBoxProps = {
  onEdit: () => void;
  palette: Palette;
  proficiencies: ComputedCharacterSheet["proficiencies"];
};

//------------------------------------------------------------------------------
// Weapon Proficiencies Box
//------------------------------------------------------------------------------

export default function WeaponProficienciesBox({
  onEdit,
  palette,
  proficiencies,
}: WeaponProficienciesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const formatFilter = useFormatWeaponFilter();
  const extra = proficiencies.weapon_filter
    .map(({ value }) => formatFilter(value))
    .filter(Boolean)
    .join(", ");
  const resources = proficiencies.weapons;
  const trained = proficiencies.weapon_types;

  return (
    <ProficiencySection onEdit={onEdit} palette={palette} title={t("weapons")}>
      <VStack gap={1.5} px={2.5} py={1.5}>
        <HStack justify="center" wrap="wrap" columnGap={3} rowGap={1}>
          {weaponTypes.map((type) => (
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
  martial: { en: "Martial", it: "Da Guerra" },
  simple: { en: "Simple", it: "Semplici" },
  weapons: { en: "Weapons", it: "Armi" },
};
