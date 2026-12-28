import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { defaultBackground } from "~/models/resources/backgrounds/background";
import { backgroundStore } from "~/models/resources/backgrounds/background-store";
import {
  localizeBackground,
  useBackgroundLocalizationContext,
} from "~/models/resources/backgrounds/localized-background";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { serializeResourceLink } from "~/models/resources/resource-link";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";

//------------------------------------------------------------------------------
// Background Box Props
//------------------------------------------------------------------------------

type BackgroundBoxProps = {
  origin: NonNullable<CharacterSheet["background"]>;
};

//------------------------------------------------------------------------------
// Background Box
//------------------------------------------------------------------------------

export default function BackgroundBox({ origin }: BackgroundBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const background = useBackground(origin.id);
  const context = useBackgroundLocalizationContext(background ?? defaultBackground);
  const title = ti("background", localizeResourceText(background?.name, context) || t("missing"));
  if (!background)
    return (
      <SheetBox title={title}>
        <SheetDescription text={t("missing")} />
      </SheetBox>
    );

  const equipment = background.starting_equipment.map((group, index) => {
    const selected = origin.equipment_indices[index];
    return selected != null && group[selected] ? [group[selected]] : group;
  });
  const localized = localizeBackground({ ...background, starting_equipment: equipment }, context);
  const increases = background.ability_scores.flatMap((ability) => {
    const value = origin.ability_increases[ability];
    return value ? [`${context.translateCreatureAbility(ability)} +${value}`] : [];
  });
  const description = localizeResourceText(background.description, context);
  const { ability_scores, feat, skill_proficiencies, starting_equipment, tool_proficiency } =
    localized;

  return (
    <SheetBox title={title}>
      {description && <SheetDescription text={description} />}
      <SheetDescription
        text={`**${ability_scores.label}.** ${increases.join(", ") || ability_scores.value || "—"}`}
      />
      <SheetDescription text={`**${feat.label}.** ${linkedValue("feat", feat)}`} />
      <SheetDescription
        text={`**${skill_proficiencies.label}.** ${skill_proficiencies.value || "—"}`}
      />
      <SheetDescription
        text={`**${tool_proficiency.label}.** ${linkedValue("tool", tool_proficiency)}`}
      />
      {starting_equipment && (
        <SheetDescription text={`**${t("equipment")}.** ${starting_equipment}.`} />
      )}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Linked Background Field
//------------------------------------------------------------------------------

function linkedValue(
  kind: "feat" | "tool",
  field: { id: string | null; link_text: string; notes: string },
) {
  if (!field.id) return field.notes || "—";
  const link = serializeResourceLink({ id: field.id, kind }, field.link_text);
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
  background: { en: "Background: <1>", it: "Background: <1>" },
  equipment: { en: "Starting equipment", it: "Equipaggiamento iniziale" },
  missing: { en: "Unavailable", it: "Non disponibile" },
};
