import { SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import { useFormatCmWithUnit } from "~/measures/distance";
import { useFormatGramsWithUnit } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useTranslateCreatureAlignment } from "~/models/types/creature-alignment";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import StatisticValue from "../../components/statistic-value";
import AbilityScoresBox from "./ability-scores-box";
import BackgroundBox from "./background-box";
import PersonalDetailBox from "./personal-detail-box";
import SpeciesBox from "./species-box";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Character Origins Panel Props
//------------------------------------------------------------------------------

type CharacterOriginsPanelProps = {
  editor: StatisticControls;
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Origins Panel
//------------------------------------------------------------------------------

export default function CharacterOriginsPanel({
  editor,
  character,
  computed,
  onChange,
  palette,
}: CharacterOriginsPanelProps) {
  const { lang, t, tpi } = useI18nLangContext(i18nContext);
  const [system] = useI18nSystem();
  const heightUnit = system === "metric" ? "cm" : "ft";
  const weightUnit = system === "metric" ? "kg" : "lb";
  const formatHeight = useFormatCmWithUnit(heightUnit);
  const formatWeight = useFormatGramsWithUnit(weightUnit);
  const translateAlignment = useTranslateCreatureAlignment(lang);
  const { alignment } = computed;

  return (
    <VStack align="stretch" gap={2}>
      <SimpleGrid columns={{ base: 2, md: 4 }} autoRows="1fr" gap={2}>
        <PersonalDetailBox
          label={t("age")}
          value={
            <StatisticValue
              editor={editor}
              label={t("age")}
              statistic={computed.age}
              target="age"
              format={(age) => tpi("years", age, String(age))}
            />
          }
        />
        <PersonalDetailBox
          label={t("height")}
          value={
            <StatisticValue
              editor={editor}
              label={t("height")}
              statistic={computed.height_cm}
              target="height_cm"
              format={formatHeight}
            />
          }
        />
        <PersonalDetailBox
          label={t("weight")}
          value={
            <StatisticValue
              editor={editor}
              label={t("weight")}
              statistic={computed.weight_g}
              target="weight_g"
              format={formatWeight}
            />
          }
        />
        <PersonalDetailBox
          label={t("alignment")}
          value={alignment ? translateAlignment(alignment) : undefined}
        />
      </SimpleGrid>
      {character.species && (
        <SpeciesBox
          palette={palette}
          onChange={onChange}
          origin={character.species}
          computed={computed}
        />
      )}
      {character.background && (
        <BackgroundBox
          origin={character.background}
          toolVariantId={computed.background_tool_variant_id}
        />
      )}
      <AbilityScoresBox editor={editor} abilities={computed.abilities} />
      {personalFields.map((field) => (
        <SheetBox key={field} title={t(field)}>
          {character[field].trim() ? (
            <SheetDescription text={character[field]} />
          ) : (
            <Text p={3} fontSize="sm" textAlign="center">
              —
            </Text>
          )}
        </SheetBox>
      ))}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Personal Fields
//------------------------------------------------------------------------------

const personalFields = ["appearance", "personality", "history", "bonds"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  "age": { en: "Age", it: "Età" },
  "alignment": { en: "Alignment", it: "Allineamento" },
  "appearance": { en: "Appearance", it: "Aspetto" },
  "bonds": { en: "Bonds", it: "Legami" },
  "height": { en: "Height", it: "Altezza" },
  "history": { en: "Backstory", it: "Storia" },
  "personality": { en: "Personality", it: "Personalità" },
  "weight": { en: "Weight", it: "Peso" },
  "years/*": { en: "<1> years", it: "<1> anni" },
  "years/1": { en: "<1> year", it: "<1> anno" },
};
