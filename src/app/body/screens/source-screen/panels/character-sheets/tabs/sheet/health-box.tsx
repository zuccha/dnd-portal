import { Box, Flex, Separator, Stack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import DefenseSummary from "../../components/defense-summary";
import SheetBox from "../../components/sheet-box";
import ArmorClassSection from "./armor-class-section";
import CurrentHitPointsSection from "./current-hit-points-section";
import DeathSaveButtons from "./death-save-buttons";
import HitDicePopover from "./hit-dice-popover";
import TemporaryHitPointsSection from "./temporary-hit-points-section";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Health Box Props
//------------------------------------------------------------------------------

type HealthBoxProps = {
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  editor: StatisticControls;
  onChange: (update: (current: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Health Box
//------------------------------------------------------------------------------

export default function HealthBox({
  character,
  computed,
  editor,
  onChange,
  palette,
}: HealthBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { current, temporary } = character.hit_points;
  const { maximum } = computed.hit_points;
  const limit = Math.max(0, maximum.value ?? 0);

  return (
    <SheetBox
      w="full"
      headerStart={
        <HitDicePopover
          levels={character.levels}
          onChange={(levels) => onChange((sheet) => ({ ...sheet, levels }))}
          palette={palette}
        />
      }
      headerEnd={
        <DeathSaveButtons
          deathSaves={character.death_saves}
          onChange={(death_saves) => onChange((sheet) => ({ ...sheet, death_saves }))}
          palette={palette}
        />
      }
      overflow="hidden"
      title={t("title")}
    >
      <>
        <Stack
          align="center"
          direction={{ base: "column", sm: "row" }}
          flex={1}
          gap={2}
          justify="space-evenly"
          separator={
            <Box
              aria-hidden
              alignSelf="stretch"
              hideBelow="sm"
              borderStartWidth="thin"
              mx={1.5}
              transform="skewX(-17deg)"
            />
          }
          wrap="wrap"
        >
          <ArmorClassSection
            armorClass={computed.armor_class}
            editor={editor}
            onShieldChange={(shield_equipped) =>
              onChange((sheet) => ({ ...sheet, shield_equipped }))
            }
            palette={palette}
            shieldEquipped={character.shield_equipped}
          />
          <CurrentHitPointsSection
            editor={editor}
            hitPoints={character.hit_points}
            limit={limit}
            maximum={maximum}
            onChange={(hit_points) => onChange((sheet) => ({ ...sheet, hit_points }))}
            palette={palette}
          />
          <TemporaryHitPointsSection
            onChange={(temporary) =>
              onChange((sheet) => ({ ...sheet, hit_points: { ...sheet.hit_points, temporary } }))
            }
            palette={palette}
            temporary={temporary}
          />
        </Stack>
        <Separator w="full" />
        <DefenseSummary onEdit={() => editor.open("defenses")} sources={computed.defense_sources} />
        {maximum.value !== undefined && (
          <Flex aria-hidden bg="border" h={1.5}>
            <Box bg={{ base: palette[800], _dark: palette[100] }} flex={Math.min(current, limit)} />
            <Box bg={{ base: palette[100], _dark: palette[700] }} flex={temporary} />
            <Box flex={Math.max(0, limit - current)} />
          </Flex>
        )}
      </>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  title: { en: "Health", it: "Salute" },
};
