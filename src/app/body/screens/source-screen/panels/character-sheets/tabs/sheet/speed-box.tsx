import { Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "../../components/sheet-box";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Speed Box Props
//------------------------------------------------------------------------------

type SpeedBoxProps = {
  editor: StatisticControls;
  speed: ComputedCharacterSheet["speed"];
};

//------------------------------------------------------------------------------
// Speed Box
//------------------------------------------------------------------------------

export default function SpeedBox({ editor, speed }: SpeedBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const format = useFormatCm();

  return (
    <SheetBox
      actions={
        <StatisticMenu
          editor={editor}
          title={t("speed")}
          format={format}
          items={[
            ...(["walk", ...additionalSpeeds] as const).map((kind) => ({
              label: t(kind),
              statistic: speed[kind],
              target: `speed.${kind}` as const,
            })),
            ...(["ignore_armor_penalty", "ignore_encumbrance_penalty"] as const).map((kind) => ({
              label: t(kind),
              statistic: { ...speed[kind], value: t(speed[kind].value ? "enabled" : "disabled") },
              target: `speed.${kind}` as const,
            })),
          ]}
        />
      }
      title={t("speed")}
      textAlign="center"
    >
      <VStack flex={1} gap={1} justify="center" p={3}>
        <Text fontSize="xl" fontWeight="semibold">
          <StatisticValue
            editor={editor}
            target="speed.walk"
            format={format}
            label={t("speed")}
            statistic={speed.walk}
          />
        </Text>
        {additionalSpeeds.map((kind) =>
          (speed[kind].value ?? 0) > 0 ? (
            <Text key={kind} fontSize="xs" fontWeight="semibold">
              <Text as="span" color="fg.muted" fontWeight="normal">
                {t(kind)}
              </Text>{" "}
              <StatisticValue
                editor={editor}
                target={`speed.${kind}`}
                format={format}
                label={t(kind)}
                statistic={speed[kind]}
              />
            </Text>
          ) : null,
        )}
      </VStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Additional Speeds
//------------------------------------------------------------------------------

const additionalSpeeds = ["fly", "swim", "climb", "burrow"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ignore_armor_penalty: { en: "Ignore Armor Penalty", it: "Ignora Penalità da Armatura" },
  ignore_encumbrance_penalty: {
    en: "Ignore Encumbrance Penalty",
    it: "Ignora Penalità da Sovraccarico",
  },
  disabled: { en: "No", it: "No" },
  enabled: { en: "Yes", it: "Sì" },
  burrow: { en: "Burrow", it: "Scavo" },
  climb: { en: "Climb", it: "Scalata" },
  fly: { en: "Fly", it: "Volo" },
  speed: { en: "Speed", it: "Velocità" },
  walk: { en: "Walk", it: "Camminata" },
  swim: { en: "Swim", it: "Nuoto" },
};
