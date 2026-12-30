import { Icon, chakra } from "@chakra-ui/react";
import { TriangleAlertIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ChoiceIssue } from "~/models/character-sheets/choices/issues";
import Tooltip from "~/ui/tooltip";

//------------------------------------------------------------------------------
// Choice Warning Props
//------------------------------------------------------------------------------

type ChoiceWarningProps = { issues: ChoiceIssue[]; onClick?: () => void; summary?: boolean };

//------------------------------------------------------------------------------
// Choice Warning
//------------------------------------------------------------------------------

export default function ChoiceWarning({ issues, onClick, summary }: ChoiceWarningProps) {
  const { t, ti, lang } = useI18nLangContext(labels);
  if (!issues.length) return null;
  const errors = issues.filter((i) => i.kind === "missing" || i.kind === "cycle");
  const count = issues.length - errors.length;
  const text = summary
    ? [...(count ? [ti("count", String(count))] : []), ...new Set(errors.map((i) => t(i.kind)))]
    : issues.map((i) =>
        "choice" in i ? ti(i.kind, i.choice.name[lang] || i.choice.key) : t(i.kind),
      );
  const icon = (
    <Icon as={TriangleAlertIcon} color={{ base: "orange.600", _dark: "orange.300" }} boxSize={4} />
  );
  return (
    <Tooltip
      showArrow
      content={text.map((line, i) => (
        <div key={i}>{line}</div>
      ))}
    >
      {onClick ? (
        <chakra.button
          type="button"
          aria-label={text.join("; ")}
          display="inline-flex"
          verticalAlign="middle"
          ms={1}
          cursor="pointer"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          {icon}
        </chakra.button>
      ) : (
        <chakra.span display="inline-flex" verticalAlign="middle" aria-label={text.join("; ")}>
          {icon}
        </chakra.span>
      )}
    </Tooltip>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  abilities: { en: "Ability score increases", it: "Incrementi delle caratteristiche" },
  count: { en: "Choices to complete: <1>", it: "Scelte da completare: <1>" },
  cycle: { en: "Circular feat grant", it: "Riferimento ciclico tra talenti" },
  equipment: { en: "Starting equipment", it: "Equipaggiamento iniziale" },
  incomplete: { en: "Missing choice: <1>", it: "Scelta mancante: <1>" },
  invalid: { en: "Invalid choice: <1>", it: "Scelta non valida: <1>" },
  missing: { en: "Unavailable resource", it: "Risorsa non disponibile" },
  size: { en: "Size", it: "Taglia" },
  tool: { en: "Tool proficiency", it: "Competenza nello strumento" },
};
