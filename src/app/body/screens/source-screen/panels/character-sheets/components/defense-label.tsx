import { Span } from "@chakra-ui/react";
import { useI18nLang } from "~/i18n/i18n-lang";
import type { I18nString } from "~/i18n/i18n-string";
import Tooltip from "~/ui/tooltip";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Defense Label Props
//------------------------------------------------------------------------------

type DefenseLabelProps = {
  children: ReactNode;
  circumstance?: I18nString;
  exclusions?: string;
};

//------------------------------------------------------------------------------
// Defense Label
//------------------------------------------------------------------------------

export default function DefenseLabel({ children, circumstance, exclusions }: DefenseLabelProps) {
  const [lang] = useI18nLang();
  const note = circumstance?.[lang];
  const content = [note, exclusions].filter(Boolean).join(" · ");
  if (!content) return children;
  return (
    <Tooltip content={content} showArrow>
      <Span
        cursor="help"
        textDecoration={note ? "underline dotted" : undefined}
        textUnderlineOffset="0.16em"
      >
        {children}
      </Span>
    </Tooltip>
  );
}
