import { Span } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import Tooltip from "~/ui/tooltip";
import { DefensePill } from "./defense-pill";

//------------------------------------------------------------------------------
// Defense Summary Props
//------------------------------------------------------------------------------

type DefenseSummaryProps = {
  conditions?: boolean;
  options: { label: string; value: string }[];
  sources: ComputedCharacterSheet["defense_sources"]["damage_defenses"];
};

//------------------------------------------------------------------------------
// Defense Summary
//------------------------------------------------------------------------------

export default function DefenseSummary({ conditions, options, sources }: DefenseSummaryProps) {
  const { lang, t } = useI18nLangContext(labels);
  const groups = new Set(Object.values(sources).filter((entry) => entry.value === "all"));
  return Array.from(groups, (entry) => {
    if (entry.operation === "revoke") return null;
    const excluded = options.filter((o) => sources[o.value] !== entry).map((o) => o.label);
    const list = new Intl.ListFormat(lang).format(excluded);
    const all = conditions ? t("conditions") : t("all");
    const short = excluded.length > 3;
    const text = excluded.length ? `${all} ${t("except")} ${short ? excluded.length : list}` : all;
    return (
      <DefensePill
        key={options.find((o) => sources[o.value] === entry)?.value}
        defense={entry.operation}
        circumstance={"circumstance" in entry.origin ? entry.origin.circumstance : undefined}
      >
        <Tooltip content={list} disabled={!short} showArrow>
          <Span>{text}</Span>
        </Tooltip>
      </DefensePill>
    );
  });
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  all: { en: "All", it: "Tutti" },
  conditions: { en: "All conditions", it: "Tutte le condizioni" },
  except: { en: "except", it: "tranne" },
};
