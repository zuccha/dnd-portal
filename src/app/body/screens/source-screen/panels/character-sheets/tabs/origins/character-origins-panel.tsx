import { SimpleGrid, Text, useMediaQuery, VStack } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import { useFormatCmWithUnit } from "~/measures/distance";
import { useFormatGramsWithUnit } from "~/measures/weight";
import { updateBaseAbilityScores } from "~/models/character-sheets/base-ability-scores";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import StatisticValue from "../../components/statistic-value";
import TraitValue from "../../components/trait-value";
import AbilityScoresBox from "./ability-scores-box";
import AbilityScoresEditor from "./ability-scores-editor";
import BackgroundBox from "./background-box";
import BackgroundEditor from "./background-editor";
import PersonalDetailBox from "./personal-detail-box";
import PersonalTextEditor from "./personal-text-editor";
import SpeciesBox from "./species-box";
import SpeciesEditor from "./species-editor";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Character Origins Panel Props
//------------------------------------------------------------------------------

type CharacterOriginsPanelProps = {
  catalogue: SheetCatalogue;
  editor: StatisticControls;
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Origins Panel
//------------------------------------------------------------------------------

export default function CharacterOriginsPanel({
  catalogue,
  editor,
  character,
  computed,
  onChange,
  palette,
}: CharacterOriginsPanelProps) {
  const { t, ti, tpi } = useI18nLangContext(i18nContext);
  const [editingScores, setEditingScores] = useState(false);
  const [originEditor, setOriginEditor] = useState<{
    kind: "species" | "background";
    firstIncomplete: boolean;
  }>();
  const [editing, setEditing] = useState<(typeof personalFields)[number]>();
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const [system] = useI18nSystem();
  const heightUnit = system === "metric" ? "cm" : "ft";
  const weightUnit = system === "metric" ? "kg" : "lb";
  const formatHeight = useFormatCmWithUnit(heightUnit);
  const formatWeight = useFormatGramsWithUnit(weightUnit);

  return (
    <VStack align="stretch" gap={2}>
      <SimpleGrid columns={{ base: 2, md: 4 }} autoRows="1fr" gap={2}>
        <PersonalDetailBox
          label={t("age")}
          value={
            <StatisticValue
              editor={editor}
              label={t("age")}
              statistic={computed.age}
              target="age"
              format={(age) => tpi("years", age, String(age))}
            />
          }
        />
        <PersonalDetailBox
          label={t("height")}
          value={
            <StatisticValue
              editor={editor}
              label={t("height")}
              statistic={computed.height_cm}
              target="height_cm"
              format={formatHeight}
            />
          }
        />
        <PersonalDetailBox
          label={t("weight")}
          value={
            <StatisticValue
              editor={editor}
              label={t("weight")}
              statistic={computed.weight_g}
              target="weight_g"
              format={formatWeight}
            />
          }
        />
        <PersonalDetailBox
          label={t("alignment")}
          value={<TraitValue editor={editor} computed={computed} target="alignment" />}
        />
      </SimpleGrid>
      <SpeciesBox
        issues={computed.choice_issues.filter((i) => i.origin === "species")}
        onEdit={(firstIncomplete = false) => setOriginEditor({ firstIncomplete, kind: "species" })}
        palette={palette}
        onChange={onChange}
        origin={character.species}
        computed={computed}
      />
      {originEditor?.kind === "species" && (
        <SpeciesEditor
          firstIncomplete={originEditor.firstIncomplete}
          catalogue={catalogue}
          character={character}
          onClose={() => setOriginEditor(undefined)}
          onSave={(species, feat_choices) =>
            onChange((sheet) => ({ ...sheet, feat_choices, species }))
          }
        />
      )}
      <BackgroundBox
        issues={computed.choice_issues.filter((i) => i.origin === "background")}
        onEdit={(firstIncomplete = false) =>
          setOriginEditor({ firstIncomplete, kind: "background" })
        }
        origin={character.background}
        toolVariantId={computed.background_tool_variant_id}
      />
      {originEditor?.kind === "background" && (
        <BackgroundEditor
          firstIncomplete={originEditor.firstIncomplete}
          catalogue={catalogue}
          character={character}
          onClose={() => setOriginEditor(undefined)}
          onSave={(background, feat_choices) =>
            onChange((sheet) => ({ ...sheet, background, feat_choices }))
          }
        />
      )}
      <AbilityScoresBox
        editor={editor}
        abilities={computed.abilities}
        onEdit={() => setEditingScores(true)}
      />
      {editingScores && (
        <AbilityScoresEditor
          base={character.base}
          onClose={() => setEditingScores(false)}
          onSave={(changes) =>
            onChange((sheet) => ({ ...sheet, base: updateBaseAbilityScores(sheet.base, changes) }))
          }
        />
      )}
      {personalFields.map((field) => (
        <SheetBox
          key={field}
          title={t(field)}
          actions={
            <IconButton
              Icon={PencilIcon}
              label={ti("edit", t(field))}
              aria-label={ti("edit", t(field))}
              position="absolute"
              insetEnd={1}
              size="2xs"
              variant="ghost"
              cursor="pointer"
              opacity={hover ? 0 : 1}
              _groupHover={{ opacity: 1 }}
              _groupFocusWithin={{ opacity: 1 }}
              onClick={() => setEditing(field)}
            />
          }
        >
          {character[field].trim() ? (
            <SheetDescription text={character[field]} />
          ) : (
            <Text p={3} fontSize="sm" textAlign="center">
              —
            </Text>
          )}
        </SheetBox>
      ))}
      {editing && (
        <PersonalTextEditor
          key={editing}
          title={t(editing)}
          value={character[editing]}
          onClose={() => setEditing(undefined)}
          onSave={(text) => onChange((sheet) => ({ ...sheet, [editing]: text }))}
        />
      )}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Personal Fields
//------------------------------------------------------------------------------

const personalFields = ["appearance", "personality", "history", "bonds"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  "age": { en: "Age", it: "Età" },
  "alignment": { en: "Alignment", it: "Allineamento" },
  "appearance": { en: "Appearance", it: "Aspetto" },
  "bonds": { en: "Bonds", it: "Legami" },
  "edit": { en: "Edit: <1>", it: "Modifica: <1>" },
  "height": { en: "Height", it: "Altezza" },
  "history": { en: "Backstory", it: "Storia" },
  "personality": { en: "Personality", it: "Personalità" },
  "weight": { en: "Weight", it: "Peso" },
  "years/*": { en: "<1> years", it: "<1> anni" },
  "years/1": { en: "<1> year", it: "<1> anno" },
};
