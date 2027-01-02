import { Box, chakra, Span, useMediaQuery } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedContribution } from "~/models/character-sheets/contribution";
import { creatureAbilities, useTranslateCreatureAbility } from "~/models/types/creature-ability";
import IconButton from "~/ui/icon-button";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Ability Scores Box Props
//------------------------------------------------------------------------------

type AbilityScoresBoxProps = {
  editor: StatisticControls;
  onEdit: () => void;
  abilities: ComputedCharacterSheet["abilities"];
};

//------------------------------------------------------------------------------
// Ability Scores Box
//------------------------------------------------------------------------------

export default function AbilityScoresBox({ editor, abilities, onEdit }: AbilityScoresBoxProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const translateAbility = useTranslateCreatureAbility(lang);

  return (
    <Box overflowX="auto">
      <SheetGroupedTable
        title={t("scores")}
        actions={
          <IconButton
            Icon={PencilIcon}
            label={t("edit")}
            aria-label={t("edit")}
            size="2xs"
            variant="ghost"
            cursor="pointer"
            opacity={hover ? 0 : 1}
            _groupHover={{ opacity: 1 }}
            _groupFocusWithin={{ opacity: 1 }}
            onClick={onEdit}
          />
        }
      >
        <chakra.thead color="fg.muted" fontSize="xs" textTransform="uppercase">
          <chakra.tr bg="bg.panel" borderWidth="thin">
            {(["ability", "base", "background", "other", "total"] as const).map((key) => (
              <chakra.th
                key={key}
                scope="col"
                textAlign={key === "ability" ? "start" : "center"}
                color={
                  key === "ability"
                    ? { base: editor.palette[800], _dark: editor.palette[100] }
                    : undefined
                }
                fontWeight={key === "ability" ? "bold" : "normal"}
                px={3}
                py={2}
              >
                {t(key)}
              </chakra.th>
            ))}
          </chakra.tr>
        </chakra.thead>
        <chakra.tbody textAlign="center">
          {creatureAbilities.map((ability) => {
            const { contributions } = abilities[ability].score;
            const groups = groupScores(contributions);
            return (
              <chakra.tr key={ability} bg="bg.panel" borderWidth="thin">
                <chakra.th scope="row" fontWeight="medium" textAlign="start" px={3} py={2}>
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
      </SheetGroupedTable>
    </Box>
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
  if (base.some((entry) => entry.origin.kind === "base" && entry.operation === "set_base"))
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
  edit: { en: "Edit base ability scores", it: "Modifica punteggi base" },
  other: { en: "Other", it: "Altro" },
  scores: { en: "Ability Scores", it: "Punteggi di Caratteristica" },
  total: { en: "Total", it: "Totale" },
};
