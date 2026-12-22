import { Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "./sheet-box";
import StatisticValue from "./statistic-value";

//------------------------------------------------------------------------------
// Speed Box Props
//------------------------------------------------------------------------------

type SpeedBoxProps = {
  speed: ComputedCharacterSheet["speed"];
};

//------------------------------------------------------------------------------
// Speed Box
//------------------------------------------------------------------------------

export default function SpeedBox({ speed }: SpeedBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const format = useFormatCm();

  return (
    <SheetBox title={t("speed")} textAlign="center">
      <Text fontSize="xl" fontWeight="semibold">
        <StatisticValue format={format} label={t("speed")} statistic={speed.walk} />
      </Text>
      {additionalSpeeds.map((kind) =>
        (speed[kind].value ?? 0) > 0 ? (
          <Text key={kind} fontSize="xs" fontWeight="semibold" mt={1}>
            <Text as="span" color="fg.muted" fontWeight="normal">
              {t(kind)}
            </Text>{" "}
            <StatisticValue format={format} label={t(kind)} statistic={speed[kind]} />
          </Text>
        ) : null,
      )}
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
  burrow: { en: "Burrow", it: "Scavo" },
  climb: { en: "Climb", it: "Scalata" },
  fly: { en: "Fly", it: "Volo" },
  speed: { en: "Speed", it: "Velocità" },
  swim: { en: "Swim", it: "Nuoto" },
};
