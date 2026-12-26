import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Palette } from "~/utils/palette";
import SkillRow from "./skill-row";

//------------------------------------------------------------------------------
// Skill Proficiency Legend Props
//------------------------------------------------------------------------------

type SkillProficiencyLegendProps = {
  palette: Palette;
};

//------------------------------------------------------------------------------
// Skill Proficiency Legend
//------------------------------------------------------------------------------

export default function SkillProficiencyLegend({ palette }: SkillProficiencyLegendProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <HStack columnGap={3.5} justify="center" rowGap={1} wrap="wrap">
      <SkillRow label={t("none")} palette={palette} proficiency={0} />
      <SkillRow label={t("half")} palette={palette} proficiency={0.5} />
      <SkillRow label={t("proficient")} palette={palette} proficiency={1} />
      <SkillRow label={t("expertise")} palette={palette} proficiency={2} />
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  expertise: { en: "Expertise", it: "Maestria" },
  half: { en: "Half Proficiency", it: "Mezza Competenza" },
  none: { en: "Not Proficient", it: "Non Competente" },
  proficient: { en: "Proficiency", it: "Competenza" },
};
