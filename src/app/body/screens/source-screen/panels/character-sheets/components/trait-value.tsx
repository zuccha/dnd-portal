import { chakra } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { TraitContribution } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useTranslateCreatureAlignment } from "~/models/types/creature-alignment";
import { useTranslateCreatureSize } from "~/models/types/creature-size";
import Tooltip from "~/ui/tooltip";
import type { StatisticControls } from "./statistic-value";

//------------------------------------------------------------------------------
// Trait Value Props
//------------------------------------------------------------------------------

type TraitValueProps = {
  computed: Pick<ComputedCharacterSheet, "alignment" | "size" | "trait_contributions">;
  editor: StatisticControls;
  target: TraitContribution["target"];
};

//------------------------------------------------------------------------------
// Trait Value
//------------------------------------------------------------------------------

export default function TraitValue({
  computed,
  editor: { open, palette },
  target,
}: TraitValueProps) {
  const { lang, t } = useI18nLangContext(labels);
  const size = useTranslateCreatureSize(lang);
  const alignment = useTranslateCreatureAlignment(lang);
  const custom = computed.trait_contributions.some(
    (c) => c.target === target && c.origin.kind === "custom",
  );
  const value =
    target === "size"
      ? computed.size && size(computed.size)
      : computed.alignment && alignment(computed.alignment);
  return (
    <Tooltip disabled={!custom} content={t("custom")} showArrow>
      <chakra.button
        type="button"
        aria-label={`${t(target)}: ${value ?? "—"}`}
        color={custom ? { base: palette[800], _dark: palette[100] } : undefined}
        cursor="pointer"
        focusVisibleRing="outside"
        onClick={() => open(target)}
      >
        {value ?? "—"}
      </chakra.button>
    </Tooltip>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  alignment: { en: "Alignment", it: "Allineamento" },
  custom: { en: "Custom contributions", it: "Contributi personalizzati" },
  size: { en: "Size", it: "Taglia" },
};
