import { Box, chakra, Span } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedContribution } from "~/models/character-sheets/contribution";
import { creatureAbilities, useTranslateCreatureAbility } from "~/models/types/creature-ability";
import SheetBox from "../../components/sheet-box";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Ability Scores Box Props
//------------------------------------------------------------------------------

type AbilityScoresBoxProps = {
  editor: StatisticControls;
  abilities: ComputedCharacterSheet["abilities"];
};

//------------------------------------------------------------------------------
// Ability Scores Box
//------------------------------------------------------------------------------

export default function AbilityScoresBox({ editor, abilities }: AbilityScoresBoxProps) {
  const { lang, t } = useI18nLangContext(labels);
  const translateAbility = useTranslateCreatureAbility(lang);

  return (
    <SheetBox title={t("scores")}>
      <Box overflowX="auto">
        <chakra.table w="full" fontSize="sm" textAlign="center" aria-label={t("scores")}>
          <chakra.thead color="fg.muted" fontSize="xs">
            <chakra.tr>
              {(["ability", "base", "background", "other", "total"] as const).map((key) => (
                <chakra.th
                  key={key}
                  scope="col"
                  textAlign={key === "ability" ? "start" : "center"}
                  p={2}
                >
                  {t(key)}
                </chakra.th>
              ))}
            </chakra.tr>
          </chakra.thead>
          <chakra.tbody>
            {creatureAbilities.map((ability) => {
              const { contributions } = abilities[ability].score;
              const groups = groupScores(contributions);
              return (
                <chakra.tr key={ability} borderTopWidth="thin">
                  <chakra.th scope="row" fontWeight="medium" textAlign="start" p={2}>
                    {translateAbility(ability)}
                  </chakra.th>
                  {groups.map((entries, column) => (
                    <chakra.td key={column} p={2}>
                      {entries.length
                        ? entries.map((entry, index) => {
                            const inactive = entry.status !== "applied";
                            const amount = entry.applied_amount ?? entry.value;
                            return (
                              <Span
                                key={index}
                                ms={index ? 1 : 0}
                                color={inactive ? "fg.muted" : undefined}
                                textDecoration={inactive ? "line-through" : undefined}
                              >
                                {entry.operation === "add" && amount !== undefined && amount >= 0
                                  ? "+"
                                  : ""}
                                {amount}
                              </Span>
                            );
                          })
                        : "—"}
                    </chakra.td>
                  ))}
                  <chakra.td p={2} fontWeight="bold">
                    <StatisticValue
                      editor={editor}
                      target={`abilities.${ability}.score`}
                      statistic={abilities[ability].score}
                      label={translateAbility(ability)}
                    />
                  </chakra.td>
                </chakra.tr>
              );
            })}
          </chakra.tbody>
        </chakra.table>
      </Box>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Group Scores
//------------------------------------------------------------------------------

function groupScores(entries: ComputedContribution[]) {
  const base: ComputedContribution[] = [];
  const background: ComputedContribution[] = [];
  const other: ComputedContribution[] = [];
  for (const entry of entries) {
    if (
      entry.value === undefined ||
      entry.status === "error" ||
      entry.status === "condition_not_met"
    )
      continue;
    const kind = entry.origin.kind;
    if (kind === "default" || kind === "base") base.push(entry);
    else if (kind === "background") background.push(entry);
    else if (entry.status === "applied") other.push(entry);
  }
  if (base.some((entry) => entry.origin.kind === "base" && entry.operation === "set"))
    return [base.filter((entry) => entry.origin.kind !== "default"), background, other];
  return [base, background, other];
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  ability: { en: "Ability", it: "Caratteristica" },
  background: { en: "Background", it: "Background" },
  base: { en: "Base", it: "Base" },
  other: { en: "Other", it: "Altro" },
  scores: { en: "Ability Scores", it: "Punteggi di Caratteristica" },
  total: { en: "Total", it: "Totale" },
};
