import { HStack, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { type CreatureSkill, useCreatureSkillOptions } from "~/models/types/creature-skill";
import SheetBox from "./sheet-box";

//------------------------------------------------------------------------------
// Passive Skills Box Props
//------------------------------------------------------------------------------

type PassiveSkillsBoxProps = {
  enabledSkills: CreatureSkill[];
  skills: ComputedCharacterSheet["skills"];
};

//------------------------------------------------------------------------------
// Passive Skills Box
//------------------------------------------------------------------------------

export default function PassiveSkillsBox({ enabledSkills, skills }: PassiveSkillsBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const options = useCreatureSkillOptions().filter(({ value }) => enabledSkills.includes(value));

  return (
    <SheetBox title={t("passive_skills")}>
      {options.map(({ label, value }) => (
        <HStack key={value} align="baseline" gap={2}>
          <Text flexShrink={0} fontSize="sm" fontWeight="semibold" textAlign="right" w={6}>
            {skills[value].passive.value ?? "-"}
          </Text>
          <Text color="fg.muted" fontSize="sm">
            {label}
          </Text>
        </HStack>
      ))}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  passive_skills: { en: "Passive Skills", it: "Abilità Passive" },
};
