import { Button, HStack } from "@chakra-ui/react";
import { memo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import Select from "~/ui/select";
import { previewCharacters, previewKeySchema, type PreviewKey } from "./preview-character";

//------------------------------------------------------------------------------
// Preview Controls Props
//------------------------------------------------------------------------------

type PreviewControlsProps = {
  onReset: (character: CharacterSheet) => void;
  onSelect: (key: PreviewKey) => void;
  selected: PreviewKey;
};

//------------------------------------------------------------------------------
// Preview Controls
//------------------------------------------------------------------------------

export default memo(function PreviewControls({
  onReset,
  onSelect,
  selected,
}: PreviewControlsProps) {
  const { t } = useI18nLangContext(i18nContext);
  return (
    <HStack justify="flex-end">
      <Select<PreviewKey>
        aria-label={t("character")}
        bg="bg.panel"
        maxW={"14em"}
        minW={0}
        onValueChange={onSelect}
        options={options}
        parse={previewKeySchema.parse}
        size="xs"
        stringify={String}
        value={selected}
      />
      <Button
        bg="bg.panel"
        onClick={() => onReset(previewCharacters[selected])}
        size="xs"
        variant="outline"
      >
        Reset
      </Button>
    </HStack>
  );
});

//------------------------------------------------------------------------------
// Preview Options
//------------------------------------------------------------------------------

const options = previewKeySchema.options.map((value) => {
  const sheet = previewCharacters[value];
  return { label: `${sheet.name} (${sheet.levels.length})`, value };
});

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  character: { en: "Preview character", it: "Personaggio di esempio" },
};
