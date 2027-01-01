import { HStack, Text, chakra } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import SheetNumberInput from "./sheet-number-input";

//------------------------------------------------------------------------------
// Benefit Uses Props
//------------------------------------------------------------------------------

type BenefitUsesProps = {
  counter?: ComputedCharacterSheet["activatable_benefits"][number]["counters"][number];
  checkboxSize?: number;
  label: string;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Benefit Uses
//------------------------------------------------------------------------------

export default function BenefitUses({
  counter,
  checkboxSize,
  label,
  onChange,
  palette,
}: BenefitUsesProps) {
  const { lang, t, ti } = useI18nLangContext(labels);
  if (!counter)
    return (
      <Text color="fg.muted" aria-label={t("unlimited")}>
        ∞
      </Text>
    );
  const { checked, id, maximum, invalidLimit, spent } = counter;
  const used = Math.min(spent, maximum ?? 0);
  const compact = checked && checked.length > 3;
  function spend(value: number | boolean[]) {
    onChange((sheet) => {
      const spent_uses = { ...sheet.spent_uses };
      if (typeof value === "number" ? value > 0 : value.some(Boolean)) spent_uses[id] = value;
      else delete spent_uses[id];
      return { ...sheet, spent_uses };
    });
  }

  const control =
    maximum === undefined ? (
      <Text color="fg.muted" aria-label={invalidLimit ? undefined : t("unlimited")}>
        {invalidLimit ? t("invalid") : "∞"}
      </Text>
    ) : checked ? (
      <HStack h={4} justify="center" gap={compact ? 0.5 : 1}>
        {checked.map((isChecked, i) => (
          <chakra.input
            key={i}
            type="checkbox"
            cursor="pointer"
            boxSize={checkboxSize ?? (compact ? 3.5 : 4)}
            flexShrink={0}
            accentColor={palette[700]}
            aria-label={ti("use", label, String(i + 1))}
            checked={isChecked}
            onChange={(e) => {
              const next = [...checked];
              next[i] = e.target.checked;
              spend(next);
            }}
          />
        ))}
      </HStack>
    ) : (
      <HStack align="center" gap={0} justify="center">
        <SheetNumberInput
          color={palette[700]}
          fontWeight="medium"
          label={ti("spent", label)}
          max={maximum}
          onValueChange={(value) => spend(Math.min(value, maximum))}
          size="sm"
          value={used}
        />
        <Text color="fg.muted" fontSize="sm" h={4} alignContent="center">
          /
        </Text>
        <SheetNumberInput
          color="fg.muted"
          label={ti("maximum", label)}
          disabled
          size="sm"
          value={maximum}
        />
      </HStack>
    );
  return counter.shared ? (
    <Tooltip showArrow content={ti("shared", counter.name[lang] || label)}>
      <chakra.span display="inline-flex">{control}</chakra.span>
    </Tooltip>
  ) : (
    control
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  invalid: { en: "Invalid limit", it: "Limite non valido" },
  maximum: { en: "<1>: maximum uses", it: "<1>: utilizzi massimi" },
  shared: { en: "Shared uses: <1>", it: "Utilizzi condivisi: <1>" },
  spent: { en: "<1>: spent uses", it: "<1>: utilizzi spesi" },
  unlimited: { en: "At will", it: "A volontà" },
  use: { en: "<1>: use <2> spent", it: "<1>: utilizzo <2> speso" },
};
