import { createIcon, Input, InputGroup, Span } from "@chakra-ui/react";
import { XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import IconButton from "~/ui/icon-button";
import type { InputProps } from "~/ui/input";
import Tooltip from "~/ui/tooltip";

//------------------------------------------------------------------------------
// Formula Input Props
//------------------------------------------------------------------------------

type FormulaInputProps = Omit<InputProps, "groupProps"> & {
  resultType?: "boolean" | "number" | "recharge";
};

//------------------------------------------------------------------------------
// Formula Input
//------------------------------------------------------------------------------

export default function FormulaInput({
  resultType = "number",
  value,
  onValueChange,
  ...props
}: FormulaInputProps) {
  const { t } = useI18nLangContext(labels);
  const clearable = !!value && !props.disabled && !props.readOnly;
  return (
    <InputGroup
      minW={0}
      endElementProps={{ gap: 1, pe: 2 }}
      endElement={
        <>
          {clearable && (
            <IconButton
              Icon={XIcon}
              label={t("clear")}
              size="2xs"
              rounded="full"
              variant="ghost"
              onClick={() => onValueChange?.("")}
            />
          )}
          <Tooltip content={t(resultType)} showArrow>
            <Span display="inline-flex" color="fg.muted" cursor="help" aria-label={t(resultType)}>
              <FormulaIcon boxSize={4} />
            </Span>
          </Tooltip>
        </>
      }
    >
      <Input
        {...props}
        pe={clearable ? 14 : 8}
        value={value}
        onChange={(event) => onValueChange?.(event.target.value)}
      />
    </InputGroup>
  );
}

//------------------------------------------------------------------------------
// Formula Icon
//------------------------------------------------------------------------------

const FormulaIcon = createIcon({
  displayName: "FormulaIcon",
  viewBox: "0 0 24 24",
  path: (
    <path
      d="M2 20c3 1 4 0 5-5l2-9c.6-3 2-4 5-3M5 9h8m0 2 7 9m1-9-9 9"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
    />
  ),
});

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  boolean: { en: "Supports boolean formulas", it: "Supporta formule booleane" },
  clear: { en: "Clear", it: "Cancella" },
  number: { en: "Supports numeric formulas", it: "Supporta formule numeriche" },
  recharge: {
    en: "Numeric formula or dice, e.g. 1d6 + 1",
    it: "Formula numerica o dadi, es. 1d6 + 1",
  },
};
