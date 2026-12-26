import { SimpleGrid } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import { useFormatCmWithUnit } from "~/measures/distance";
import { useFormatGramsWithUnit } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { useTranslateCreatureAlignment } from "~/models/types/creature-alignment";
import PersonalDetailBox from "./personal-detail-box";

//------------------------------------------------------------------------------
// Character Origins Panel Props
//------------------------------------------------------------------------------

type CharacterOriginsPanelProps = {
  character: CharacterSheet;
};

//------------------------------------------------------------------------------
// Character Origins Panel
//------------------------------------------------------------------------------

export default function CharacterOriginsPanel({ character }: CharacterOriginsPanelProps) {
  const { lang, t, tpi } = useI18nLangContext(i18nContext);
  const [system] = useI18nSystem();
  const heightUnit = system === "metric" ? "cm" : "ft";
  const weightUnit = system === "metric" ? "kg" : "lb";
  const formatHeight = useFormatCmWithUnit(heightUnit);
  const formatWeight = useFormatGramsWithUnit(weightUnit);
  const translateAlignment = useTranslateCreatureAlignment(lang);
  const { age, alignment, height_cm, weight_g } = character;

  return (
    <SimpleGrid columns={{ base: 2, md: 4 }} autoRows="1fr" gap={2}>
      <PersonalDetailBox
        label={t("age")}
        value={age === undefined ? undefined : tpi("years", age, String(age))}
      />
      <PersonalDetailBox
        label={t("height")}
        value={height_cm === undefined ? undefined : formatHeight(height_cm)}
      />
      <PersonalDetailBox
        label={t("weight")}
        value={weight_g === undefined ? undefined : formatWeight(weight_g)}
      />
      <PersonalDetailBox
        label={t("alignment")}
        value={alignment ? translateAlignment(alignment) : undefined}
      />
    </SimpleGrid>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  "age": { en: "Age", it: "Età" },
  "alignment": { en: "Alignment", it: "Allineamento" },
  "height": { en: "Height", it: "Altezza" },
  "weight": { en: "Weight", it: "Peso" },
  "years/*": { en: "<1> years", it: "<1> anni" },
  "years/1": { en: "<1> year", it: "<1> anno" },
};
