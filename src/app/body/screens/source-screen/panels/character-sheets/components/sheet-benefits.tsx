import { Box, HStack, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { Benefit } from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import { groupBenefits } from "~/models/character-sheets/benefits/list";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { explicitOptions } from "~/models/character-sheets/choices/sources";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { contextualBenefitText } from "~/models/resources/describe-benefits";
import { localizeResourceText } from "~/models/resources/localized-resource";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import { useChoiceText } from "../use-choice-text";
import BenefitCounters from "./benefit-counters";
import BenefitUses from "./benefit-uses";
import ChoiceDescription from "./choice-description";
import SheetDescription from "./sheet-description";
import { useFormatRecharge } from "./use-format-recharge";

//------------------------------------------------------------------------------
// Sheet Benefits Props
//------------------------------------------------------------------------------

type SheetBenefitsProps = {
  benefits: (Pick<
    Benefit,
    "id" | "name" | "description" | "group" | "hide_name" | "circumstance"
  > & {
    unlock_level: number | null;
  })[];
  choices: ComputedCharacterSheet["choices"];
  entries: Benefit[];
  activatableBenefits?: ComputedCharacterSheet["activatable_benefits"];
  inventoryCounters?: ComputedCharacterSheet["inventory"]["items"][number]["counters"];
  grantPath?: string;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};
//------------------------------------------------------------------------------
// Sheet Benefits
//------------------------------------------------------------------------------

export default function SheetBenefits({
  benefits,
  choices,
  entries,
  activatableBenefits,
  inventoryCounters,
  grantPath,
  onChange,
  palette,
}: SheetBenefitsProps) {
  const { lang, ti } = useI18nLangContext(labels);
  const formatRecharge = useFormatRecharge();
  const [system] = useI18nSystem();
  const context = { lang, system };
  const interpolate = useChoiceText(lang);

  function renderBenefit(entry: Benefit) {
    const { id } = entry;
    const b = benefits.find((item) => item.id === id);
    if (!b) return null;
    const benefit = activatableBenefits?.find(
      (item) =>
        item.status === "applied" &&
        (grantPath ? item.origin.grant_path === grantPath : item.origin.kind === "species") &&
        item.origin.benefit_id === id,
    );
    const counters =
      inventoryCounters && entry.activation
        ? (entry.counter_ids ?? []).flatMap((key) => inventoryCounters.get(key) ?? [])
        : benefit?.counters;
    const individual = inventoryCounters ? counters?.filter((c) => !c.shared) : counters;
    const counter = individual?.length === 1 ? individual[0] : undefined;
    const circumstance = grantPath ? undefined : b.circumstance?.[lang];
    const name = b.hide_name && !inventoryCounters ? "" : localizeResourceText(b.name, context);
    const title =
      b.unlock_level === null ? name : `${name} (${ti("level", String(b.unlock_level))})`.trim();
    const body = contextualBenefitText(localizeResourceText(b.description, context), "description");
    return (
      <Box
        key={b.id}
        px={b.group ? 7 : 3}
        py={3}
        opacity={b.unlock_level === null ? undefined : 0.6}
      >
        {(title || counters) && (
          <HStack wrap="wrap" mb={body ? 1 : 0}>
            {title && (
              <Tooltip content={circumstance} disabled={!circumstance} showArrow>
                <Text
                  textDecoration={circumstance ? "underline dotted" : undefined}
                  fontSize="sm"
                  fontWeight="bold"
                >
                  {title}
                </Text>
              </Tooltip>
            )}
            {(counter || counters?.length === 0) && (
              <Box alignSelf="center">
                <BenefitUses
                  checkboxSize={3}
                  counter={counter}
                  label={title || localizeResourceText(b.name, context)}
                  palette={palette}
                  onChange={onChange}
                />
              </Box>
            )}
            {counter && counter.recharge.length > 0 && (
              <Text fontSize="sm" color="fg.muted">
                [{formatRecharge(counter.recharge)}]
              </Text>
            )}
          </HStack>
        )}
        {individual && individual.length > 1 && (
          <BenefitCounters counters={individual} onChange={onChange} palette={palette} />
        )}
        {body && <ChoiceDescription unpadded answers={choices} text={body} />}
      </Box>
    );
  }
  return (
    <>
      {groupBenefits(
        entries,
        choices.map((a) => a.choice),
      ).map((entry) => {
        if (!("sources" in entry)) return renderBenefit(entry);
        const resolved = choices.find((answer) => answer.choice.id === entry.id);
        if (!resolved) return null;
        const { choice, status } = resolved;
        if (status === "inactive") return null;
        const title = localizeResourceText(choice.name, context) || choice.key;
        const selection = interpolate(`[[#${choice.key}/*]]`, choices, "name");
        const fields = choice.sources.flatMap((s) =>
          s.type === "explicit"
            ? s.fields.map((f) => ({ ...f, key: `${s.key ? `/${s.key}` : ""}:${f.key}` }))
            : [],
        );
        const details = fields.flatMap((field) => {
          const value = interpolate(`[[#${choice.key}${field.key}]]`, choices, "name");
          const label = localizeResourceText(field.name, context) || field.key;
          return value ? [`${label}: ${value}`] : [];
        });
        const suffix = details.length ? ` (${details.join("; ")})` : "";
        const description = localizeResourceText(choice.description, context);
        const marker = `[[#${choice.key}]]`;
        return [
          <Box key={choice.id} px={choice.requires_option ? 7 : 3} py={3}>
            <Text fontSize="sm" fontWeight="semibold" mb={1}>
              {title}
            </Text>
            {selection && !description.includes(`[[#${choice.key}`) ? (
              <SheetDescription
                unpadded
                selections={[{ key: choice.key, value: selection }]}
                text={`${marker}${suffix}.`}
              />
            ) : (
              <ChoiceDescription unpadded answers={choices} text={description} />
            )}
          </Box>,
          ...explicitOptions(entry).flatMap((o) =>
            entries
              .filter((b) => b.group?.choice_id === choice.id && b.group.option_id === o.id)
              .map(renderBenefit),
          ),
        ];
      })}
    </>
  );
}
//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { ...benefitLabels, level: { en: "Level <1>", it: "Livello <1>" } };
