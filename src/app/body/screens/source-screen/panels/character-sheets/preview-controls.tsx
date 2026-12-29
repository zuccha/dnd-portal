import { Button, HStack } from "@chakra-ui/react";
import { memo } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { illuminationSchema } from "~/models/character-sheets/illumination";
import Select from "~/ui/select";
import { previewCharacters, previewKeySchema, type PreviewKey } from "./preview-character";

//------------------------------------------------------------------------------
// Preview Controls Props
//------------------------------------------------------------------------------

type PreviewControlsProps = {
  illumination: CharacterSheet["illumination"];
  onChange: (update: CharacterSheet | ((current: CharacterSheet) => CharacterSheet)) => void;
  onSelect: (key: PreviewKey) => void;
  selected: PreviewKey;
};

//------------------------------------------------------------------------------
// Preview Controls
//------------------------------------------------------------------------------

export default memo(function PreviewControls({
  illumination,
  onChange,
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
      <Select.Enum
        aria-label={t("illumination")}
        bg="bg.panel"
        maxW="12em"
        minW={0}
        onValueChange={(value) =>
          onChange((current) => ({
            ...current,
            illumination: value === "unspecified" ? null : value,
          }))
        }
        options={[
          { label: t("unspecified"), value: "unspecified" as const },
          ...illuminationSchema.unwrap().options.map((value) => ({ label: t(value), value })),
        ]}
        size="xs"
        value={illumination ?? "unspecified"}
      />
      <Button
        bg="bg.panel"
        onClick={() => onChange(previewCharacters[selected])}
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
  bright_light: { en: "Bright Light", it: "Luce Intensa" },
  character: { en: "Preview character", it: "Personaggio di esempio" },
  darkness: { en: "Darkness", it: "Oscurità" },
  dim_light: { en: "Dim Light", it: "Luce Fioca" },
  illumination: { en: "Illumination", it: "Illuminazione" },
  unspecified: { en: "No Illumination", it: "Nessuna Illuminazione" },
};
