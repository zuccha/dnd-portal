import { Center } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import SheetBox from "../../components/sheet-box";
import SheetKeyValueBox from "../../components/sheet-key-value-box";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Senses Box Props
//------------------------------------------------------------------------------

type SensesBoxProps = {
  editor: StatisticControls;
  senses: ComputedCharacterSheet["senses"];
};

//------------------------------------------------------------------------------
// Senses Box
//------------------------------------------------------------------------------

export default function SensesBox({ editor, senses }: SensesBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const format = useFormatCm();
  const actions = (
    <StatisticMenu
      editor={editor}
      title={t("senses")}
      format={format}
      items={senseKinds.map((kind) => ({
        label: t(kind),
        statistic: senses[kind],
        target: `senses.${kind}`,
      }))}
    />
  );
  const rows = senseKinds
    .filter((kind) => (senses[kind].value ?? 0) > 0)
    .map((kind) => ({
      key: kind,
      label: t(kind),
      value: (
        <StatisticValue
          editor={editor}
          target={`senses.${kind}`}
          format={format}
          label={t(kind)}
          statistic={senses[kind]}
        />
      ),
    }));

  if (rows.length === 0) {
    return (
      <SheetBox actions={actions} title={t("senses")}>
        <Center color="fg.muted" flex={1} p={3}>
          —
        </Center>
      </SheetBox>
    );
  }

  return <SheetKeyValueBox actions={actions} rows={rows} title={t("senses")} />;
}

//------------------------------------------------------------------------------
// Sense Kinds
//------------------------------------------------------------------------------

const senseKinds = ["darkvision", "tremorsense", "blindsight", "truesight"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  blindsight: { en: "Blindsight", it: "Vista Cieca" },
  darkvision: { en: "Darkvision", it: "Scurovisione" },
  senses: { en: "Senses", it: "Sensi" },
  tremorsense: { en: "Tremorsense", it: "Percezione Tellurica" },
  truesight: { en: "Truesight", it: "Vista Pura" },
};
