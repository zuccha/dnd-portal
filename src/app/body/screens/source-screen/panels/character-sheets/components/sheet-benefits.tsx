import { Box } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { BenefitEntry } from "~/models/character-sheets/benefit";
import { orderedEntries } from "~/models/character-sheets/benefits/list";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { useChoiceText } from "../use-choice-text";
import SheetDescription from "./sheet-description";

//------------------------------------------------------------------------------
// Sheet Benefits Props
//------------------------------------------------------------------------------

type SheetBenefitsProps = {
  benefits: ComputedCharacterSheet["species_benefits"];
  choices: ComputedCharacterSheet["choices"];
  entries: BenefitEntry[];
  unpadded?: boolean;
};
//------------------------------------------------------------------------------
// Sheet Benefits
//------------------------------------------------------------------------------

export default function SheetBenefits({
  benefits,
  choices,
  entries,
  unpadded,
}: SheetBenefitsProps) {
  const { lang, ti } = useI18nLangContext(labels);
  const [system] = useI18nSystem();
  const context = { lang, system };
  const interpolate = useChoiceText(lang);
  function renderBenefit(id: string) {
    const b = benefits.find((item) => item.id === id);
    if (!b) return null;
    const name = localizeResourceText(b.name, context);
    const title =
      b.unlock_level === null ? name : `${name} (${ti("level", String(b.unlock_level))})`;
    const body = interpolate(localizeResourceText(b.description, context), choices);
    return (
      <Box
        key={b.id}
        ps={b.requires_option ? 4 : 0}
        opacity={b.unlock_level === null ? undefined : 0.6}
      >
        <SheetDescription unpadded={unpadded} text={`${title ? `**${title}.** ` : ""}${body}`} />
      </Box>
    );
  }
  return (
    <>
      {orderedEntries(entries).map((entry) => {
        if (entry.type === "benefit") return renderBenefit(entry.value.id);
        const resolved = choices.find((answer) => answer.choice.id === entry.value.id);
        if (!resolved) return null;
        const { choice, status } = resolved;
        if (status === "inactive") return null;
        const title = localizeResourceText(choice.name, context) || choice.key;
        const selection = interpolate(`[[#${choice.key}]]`, choices, "name");
        const fields = choice.type === "explicit" ? choice.fields : [];
        const details = fields.flatMap((field) => {
          const value = interpolate(`[[#${choice.key}:${field.key}]]`, choices, "name");
          const label = localizeResourceText(field.name, context) || field.key;
          return value ? [`${label}: ${value}`] : [];
        });
        const suffix = details.length ? ` (${details.join("; ")})` : "";
        const description = localizeResourceText(choice.description, context);
        const marker = `[[#${choice.key}]]`;
        const body = interpolate(description, choices, "name", selection ? choice.key : undefined);
        const answer = selection && !body.includes(marker) ? `${marker}${suffix}.` : body;
        return (
          <Box key={choice.id} ps={choice.requires_option ? 4 : 0}>
            <SheetDescription
              unpadded={unpadded}
              selections={selection ? [{ key: choice.key, value: selection }] : undefined}
              text={`**${title}.** ${answer}`}
            />
          </Box>
        );
      })}
    </>
  );
}
//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { level: { en: "Level <1>", it: "Livello <1>" } };
