import { useMediaQuery } from "@chakra-ui/react";
import { VStack } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ChoiceIssue } from "~/models/character-sheets/choices/issues";
import { defaultBackground } from "~/models/resources/backgrounds/background";
import { backgroundStore } from "~/models/resources/backgrounds/background-store";
import {
  localizeBackground,
  useBackgroundLocalizationContext,
} from "~/models/resources/backgrounds/localized-background";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { serializeResourceLink } from "~/models/resources/resource-link";
import IconButton from "~/ui/icon-button";
import ChoiceWarning from "../../components/choice-warning";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import SheetResourceName from "../../components/sheet-resource-name";
import { backgroundEquipment } from "./background-equipment";

//------------------------------------------------------------------------------
// Background Box Props
//------------------------------------------------------------------------------

type BackgroundBoxProps = {
  origin: CharacterSheet["background"];
  issues: ChoiceIssue[];
  onEdit: (firstIncomplete?: boolean) => void;
  toolVariantId: string | null;
};

//------------------------------------------------------------------------------
// Background Box
//------------------------------------------------------------------------------

export default function BackgroundBox({
  origin,
  toolVariantId,
  issues,
  onEdit,
}: BackgroundBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const actions = (
    <IconButton
      Icon={PencilIcon}
      label={t("edit")}
      aria-label={t("edit")}
      position="absolute"
      insetEnd={1}
      size="2xs"
      variant="ghost"
      cursor="pointer"
      opacity={hover ? 0 : 1}
      _groupHover={{ opacity: 1 }}
      _groupFocusWithin={{ opacity: 1 }}
      onClick={() => onEdit()}
    />
  );
  const background = useBackground(origin?.id ?? "");
  const resolved =
    background && toolVariantId
      ? { ...background, tool_proficiency_id: toolVariantId }
      : background;
  const context = useBackgroundLocalizationContext(resolved ?? defaultBackground);
  const title = (
    <>
      {t("background")}:{" "}
      {background ? <SheetResourceName resource={background} /> : origin ? t("missing") : "—"}
      <ChoiceWarning issues={issues} onClick={() => onEdit(true)} />
    </>
  );
  if (!origin || !background || !resolved)
    return (
      <SheetBox title={title} actions={actions}>
        {origin && <SheetDescription text={t("missing")} />}
      </SheetBox>
    );

  const equipment = backgroundEquipment(background, toolVariantId).map((group, index) => {
    const selected = origin.equipment_indices[index];
    return selected != null && group[selected] ? [group[selected]] : group;
  });
  const localized = localizeBackground({ ...resolved, starting_equipment: equipment }, context);
  const increases = background.ability_scores.flatMap((ability) => {
    const value = origin.ability_increases[ability];
    return value
      ? [{ key: ability, value: `${context.translateCreatureAbility(ability)} +${value}` }]
      : [];
  });
  const incompleteScores = issues.some((i) => i.kind === "abilities");
  const incompleteTool = issues.some((i) => i.kind === "tool");
  const equipmentSelections: { key: string; value: string; complete: boolean }[] = [];
  const equipmentText = equipment
    .map((group, i) => {
      const value = localizeBackground(
        { ...resolved, starting_equipment: [group] },
        context,
      ).starting_equipment;
      if (!value || (background.starting_equipment[i]?.length ?? 0) <= 1) return value;
      const key = `equipment${i}`;
      equipmentSelections.push({ complete: group.length === 1, key, value });
      return `[[#${key}]]`;
    })
    .filter(Boolean)
    .join("\n");
  const description = localizeResourceText(background.description, context);
  const { ability_scores, feat, skill_proficiencies, starting_equipment, tool_proficiency } =
    localized;

  return (
    <SheetBox title={title} actions={actions}>
      <VStack align="stretch" gap={0} divideY="thin" divideColor="border">
        {description && <SheetDescription text={description} />}
        <SheetDescription
          selections={[
            {
              complete: !incompleteScores,
              key: "scores",
              value: increases.map((i) => i.value).join(", ") || ability_scores.value,
            },
          ]}
          text={formatField(ability_scores.label, ability_scores.value ? "[[#scores]]" : "")}
        />
        <SheetDescription text={formatField(feat.label, linkedValue("feat", feat))} />
        <SheetDescription
          text={formatField(skill_proficiencies.label, skill_proficiencies.value)}
        />
        <SheetDescription
          selections={
            toolVariantId
              ? [
                  {
                    key: "tool",
                    value: serializeResourceLink(
                      { id: toolVariantId, kind: "tool" },
                      tool_proficiency.link_text,
                    ),
                  },
                ]
              : incompleteTool
                ? [{ complete: false, key: "tool", value: linkedValue("tool", tool_proficiency) }]
                : undefined
          }
          text={formatField(
            tool_proficiency.label,
            incompleteTool
              ? "[[#tool]]"
              : linkedValue("tool", tool_proficiency, toolVariantId ? "[[#tool]]" : undefined),
          )}
        />
        {starting_equipment && (
          <SheetDescription
            selections={equipmentSelections}
            text={formatField(t("equipment"), equipmentText)}
          />
        )}
      </VStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Format Background Field
//------------------------------------------------------------------------------

function formatField(label: string, value: string) {
  const text = value.trim() || "—";
  const suffix = text === "—" || /[.!?…]$/.test(text) ? "" : ".";
  return `**${label}.** ${text}${suffix}`;
}

//------------------------------------------------------------------------------
// Linked Background Field
//------------------------------------------------------------------------------

function linkedValue(
  kind: "feat" | "tool",
  field: { id: string | null; link_text: string; notes: string },
  selection?: string,
) {
  if (!field.id) return field.notes;
  const link = selection ?? serializeResourceLink({ id: field.id, kind }, field.link_text);
  return field.notes ? `${link} (${field.notes})` : link;
}

//------------------------------------------------------------------------------
// Background Store
//------------------------------------------------------------------------------

const { useResource: useBackground } = backgroundStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  background: { en: "Background", it: "Background" },
  edit: { en: "Edit background", it: "Modifica background" },
  equipment: { en: "Starting equipment", it: "Equipaggiamento iniziale" },
  missing: { en: "Unavailable", it: "Non disponibile" },
};
