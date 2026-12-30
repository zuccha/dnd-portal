import { Box, Text, VStack } from "@chakra-ui/react";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ResolvedChoice } from "~/models/character-sheets/choices/resolve";
import { choiceReferencePattern } from "~/models/character-sheets/choices/text";
import type { Background } from "~/models/resources/backgrounds/background";
import {
  localizeBackground,
  useBackgroundLocalizationContext,
} from "~/models/resources/backgrounds/localized-background";
import { formatBenefitText } from "~/models/resources/describe-benefits";
import { featStore } from "~/models/resources/feats/feat-store";
import {
  localizeResourceText,
  useResourceLocalizationContext,
} from "~/models/resources/localized-resource";
import type { Species } from "~/models/resources/species/species";
import { speciesStore } from "~/models/resources/species/species-store";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import { backgroundEquipment } from "../tabs/origins/background-equipment";
import { useChoiceText } from "../use-choice-text";
import SheetDescription from "./sheet-description";

//------------------------------------------------------------------------------
// Wizard Resource Info Props
//------------------------------------------------------------------------------

export type WizardResourceInfoProps =
  | { kind: "species"; species: Species; size?: string; answers: ResolvedChoice[] }
  | { kind: "feat"; id: string; answers: ResolvedChoice[] }
  | {
      kind: "background";
      background: Background;
      draft: NonNullable<CharacterSheet["background"]>;
      chooseTool: boolean;
    };

//------------------------------------------------------------------------------
// Wizard Resource Info
//------------------------------------------------------------------------------

export default function WizardResourceInfo(props: WizardResourceInfoProps) {
  switch (props.kind) {
    case "species":
      return <SpeciesInfo {...props} />;
    case "background":
      return <BackgroundInfo {...props} />;
    case "feat":
      return <FeatInfo {...props} />;
  }
}

//------------------------------------------------------------------------------
// Species Info
//------------------------------------------------------------------------------

function SpeciesInfo({
  species,
  size,
  answers,
}: Extract<WizardResourceInfoProps, { kind: "species" }>) {
  const localized = useSpecies(species.id);
  const sizes = useCreatureSizeOptions();
  const selected = sizes.find((o) => o.value === size);
  if (!localized) return null;
  return (
    <Details
      resource={localized}
      fields={[localized.speed]}
      descriptor={
        species.sizes.length > 1
          ? localized.descriptor.replace(localized.sizes.value, "[[#size]]")
          : localized.descriptor
      }
      selections={[
        { key: "size", value: selected?.label ?? localized.sizes.value, complete: !!selected },
      ]}
    >
      <BenefitText resource={species} answers={answers} />
    </Details>
  );
}

//------------------------------------------------------------------------------
// Background Info
//------------------------------------------------------------------------------

function BackgroundInfo({
  background,
  draft,
  chooseTool,
}: Extract<WizardResourceInfoProps, { kind: "background" }>) {
  const groups = backgroundEquipment(background, draft.tool_variant_id);
  const resolved = {
    ...background,
    starting_equipment: groups,
    tool_proficiency_id: draft.tool_variant_id ?? background.tool_proficiency_id,
  };
  const context = useBackgroundLocalizationContext(resolved);
  const localized = localizeBackground(resolved, context);
  const scores = background.ability_scores.flatMap((key) => {
    const n = draft.ability_increases[key];
    return n ? [`${context.translateCreatureAbility(key)} +${n}`] : [];
  });
  const selections: Selection[] = [];
  function highlight(value: string, complete: boolean) {
    const key = `option${selections.length}`;
    selections.push({ complete, key, value });
    return `[[#${key}]]`;
  }
  const fields = [
    {
      ...localized.ability_scores,
      value: highlight(
        scores.join(", ") || localized.ability_scores.value,
        Object.values(draft.ability_increases).reduce<number>((a, b) => a + (b ?? 0), 0) ===
          Math.min(3, background.ability_scores.length * 2),
      ),
    },
    localized.feat,
    localized.skill_proficiencies,
    chooseTool
      ? {
          ...localized.tool_proficiency,
          value: highlight(localized.tool_proficiency.value, !!draft.tool_variant_id),
        }
      : localized.tool_proficiency,
  ];
  const equipment = groups
    .map((group, i) => {
      const index = draft.equipment_indices[i];
      const chosen = index == null ? undefined : group[index];
      const text = localizeBackground(
        { ...resolved, starting_equipment: [chosen ? [chosen] : group] },
        context,
      ).starting_equipment;
      return group.length > 1 ? highlight(text, !!chosen) : text;
    })
    .join("\n");
  const text = localizeBackground({ ...resolved, starting_equipment: [] }, context).description;
  return (
    <Details resource={localized} fields={fields} selections={selections}>
      {text && <SheetDescription unpadded text={text} />}
      {equipment && (
        <SheetDescription
          unpadded
          selections={selections}
          text={context.ti("starting_equipment", equipment)}
        />
      )}
    </Details>
  );
}

//------------------------------------------------------------------------------
// Feat Info
//------------------------------------------------------------------------------

function FeatInfo({ id, answers }: Extract<WizardResourceInfoProps, { kind: "feat" }>) {
  const feat = useFeat(id);
  const localized = useLocalizedFeat(id);
  if (!feat || !localized) return null;
  return (
    <Details resource={localized} fields={[localized.minimum_level, localized.prerequisite]}>
      <BenefitText resource={feat} answers={answers} />
    </Details>
  );
}

//------------------------------------------------------------------------------
// Benefit Text
//------------------------------------------------------------------------------

function BenefitText({
  resource,
  answers,
}: {
  resource: Pick<Species, "description" | "benefits" | "choices">;
  answers: ResolvedChoice[];
}) {
  const context = useResourceLocalizationContext(labels);
  const interpolate = useChoiceText(context.lang);
  const text = formatBenefitText(
    localizeResourceText(resource.description, context),
    resource.benefits,
    resource.choices,
    context,
    answers,
  );
  const selections: Selection[] = [];
  const description = text.replace(choiceReferencePattern, (match, key) => {
    const answer = answers.find((a) => a.choice.key === key);
    const value = interpolate(match, answers, "name");
    if (!answer || !value) return value;
    const token = `choice${selections.length}`;
    const [first, ...rest] = value.split("\n");
    selections.push({ key: token, value: first!, complete: answer.status === "complete" });
    return [`[[#${token}]]`, ...rest].join("\n");
  });
  return description ? (
    <SheetDescription unpadded selections={selections} text={description} />
  ) : null;
}

//------------------------------------------------------------------------------
// Selection
//------------------------------------------------------------------------------

type Selection = { key: string; value: string; complete: boolean };

//------------------------------------------------------------------------------
// Resource Details
//------------------------------------------------------------------------------

function Details({
  resource,
  fields,
  children,
  selections,
  descriptor = resource.descriptor,
}: {
  resource: { name: string; descriptor: string };
  fields: { label: string; value: string }[];
  children: React.ReactNode;
  selections?: Selection[];
  descriptor?: string;
}) {
  return (
    <VStack align="stretch" gap={4}>
      <Box>
        <Text fontSize="xl" fontWeight="bold">
          {resource.name}
        </Text>
        <Box color="fg.muted">
          <SheetDescription unpadded selections={selections} text={descriptor} />
        </Box>
      </Box>
      <VStack align="stretch" gap={1}>
        {fields
          .filter((f) => f.value)
          .map((f) => (
            <SheetDescription
              key={f.label}
              unpadded
              selections={selections}
              text={`**${f.label}:** ${f.value}`}
            />
          ))}
      </VStack>
      {children}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Species Store
//------------------------------------------------------------------------------

const { useLocalizedResource: useSpecies } = speciesStore;

//------------------------------------------------------------------------------
// Feat Store
//------------------------------------------------------------------------------

const { useLocalizedResource: useLocalizedFeat, useResource: useFeat } = featStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { level: { en: "Level <1>", it: "Livello <1>" } };
