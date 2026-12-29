import { HStack, Stack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { adjustHitPoints, type HitPoints } from "~/models/character-sheets/hit-points";
import type { Palette } from "~/utils/palette";
import SheetNumberInput from "../../components/sheet-number-input";
import SheetStepButton from "../../components/sheet-step-button";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Current Hit Points Section Props
//------------------------------------------------------------------------------

type CurrentHitPointsSectionProps = {
  editor: StatisticControls;
  hitPoints: HitPoints;
  limit: number;
  maximum: ComputedStatistic;
  onChange: (hitPoints: HitPoints) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Current Hit Points Section
//------------------------------------------------------------------------------

export default function CurrentHitPointsSection({
  editor,
  hitPoints,
  limit,
  maximum,
  onChange,
  palette,
}: CurrentHitPointsSectionProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const { current, temporary } = hitPoints;
  return (
    <VStack flex={{ sm: 2 }} gap={0.5} py={2}>
      <Text
        color="fg.muted"
        fontSize="2xs"
        fontWeight="semibold"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("current")}
      </Text>
      {maximum.value === undefined ? (
        "—"
      ) : (
        <HStack gap={3}>
          <Stack direction={{ base: "column", sm: "row" }} gap={1.5}>
            <SheetStepButton
              label={ti("damage", "5")}
              onClick={() => onChange(adjustHitPoints(hitPoints, -5, limit))}
              palette={palette}
            >
              -5
            </SheetStepButton>
            <SheetStepButton
              label={ti("damage", "1")}
              onClick={() => onChange(adjustHitPoints(hitPoints, -1, limit))}
              palette={palette}
            >
              -1
            </SheetStepButton>
          </Stack>
          <HStack fontSize="4xl" fontWeight="semibold" gap={0.5} lineHeight={1}>
            <SheetNumberInput
              color={current <= limit / 4 ? "fg.error" : "fg"}
              label={t("current_hp")}
              max={limit}
              onValueChange={(value) => onChange({ current: value, temporary })}
              value={current}
            />
            <Text color="fg.muted">/</Text>
            <Text color="fg.muted">
              <StatisticValue
                editor={editor}
                target={`hit_points.maximum`}
                label={t("maximum")}
                statistic={{ ...maximum, value: limit }}
              />
            </Text>
          </HStack>
          <Stack direction={{ base: "column", sm: "row" }} gap={1.5}>
            <SheetStepButton
              label={ti("heal", "1")}
              onClick={() => onChange(adjustHitPoints(hitPoints, 1, limit))}
              palette={palette}
            >
              +1
            </SheetStepButton>
            <SheetStepButton
              label={ti("heal", "5")}
              onClick={() => onChange(adjustHitPoints(hitPoints, 5, limit))}
              palette={palette}
            >
              +5
            </SheetStepButton>
          </Stack>
        </HStack>
      )}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  current: { en: "Current HP", it: "Punti Ferita" },
  current_hp: { en: "Current HP", it: "PF attuali" },
  damage: { en: "Take <1> damage", it: "Subisci <1> danni" },
  heal: { en: "Heal <1> HP", it: "Recupera <1> PF" },
  maximum: { en: "Maximum Hit Points", it: "Punti Ferita Massimi" },
};
