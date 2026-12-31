import { chakra } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { useTranslateCreatureAlignment } from "~/models/types/creature-alignment";
import { useTranslateCreatureSize } from "~/models/types/creature-size";
import Tooltip from "~/ui/tooltip";
import type { StatisticControls } from "./statistic-value";

//------------------------------------------------------------------------------
// Trait Value Props
//------------------------------------------------------------------------------

type TraitValueProps = {
  computed: Pick<
    ComputedCharacterSheet,
    "alignment" | "size" | "trait_contributions" | "carrying_capacity"
  >;
  editor: StatisticControls;
  target: "alignment" | "size" | "carrying_capacity.size";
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
  const selectedSize =
    target === "carrying_capacity.size" ? computed.carrying_capacity.size : computed.size;
  const value =
    target === "alignment"
      ? computed.alignment && alignment(computed.alignment)
      : selectedSize && size(selectedSize);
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
  "carrying_capacity.size": { en: "Carrying size", it: "Taglia per il trasporto" },
  "alignment": { en: "Alignment", it: "Allineamento" },
  "custom": { en: "Custom contributions", it: "Contributi personalizzati" },
  "size": { en: "Size", it: "Taglia" },
};
