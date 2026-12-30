import { HStack, IconButton, Popover, Portal, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  bardicInspirationDieSchema,
  type CharacterSheet,
} from "~/models/character-sheets/character-sheet";
import type { Palette } from "~/utils/palette";
import { dieFaceIcons } from "../../components/die-face-icons";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import { sheetIconCheckboxSizes } from "../../components/sheet-icon-checkbox-sizes";

//------------------------------------------------------------------------------
// Bardic Inspiration Box Props
//------------------------------------------------------------------------------

type BardicInspirationBoxProps = {
  bardic: CharacterSheet["inspiration"]["bardic"];
  onChange: (value: CharacterSheet["inspiration"]["bardic"]) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Bardic Inspiration Box
//------------------------------------------------------------------------------

export default function BardicInspirationBox({
  bardic,
  onChange,
  palette,
}: BardicInspirationBoxProps) {
  const { t, ti } = useI18nLangContext(labels);
  const [open, setOpen] = useState(false);
  const accent = { base: palette[800], _dark: palette[100] };
  const size = sheetIconCheckboxSizes.lg;
  return (
    <VStack
      bgColor="bg.panel"
      borderColor="border.emphasized"
      borderWidth="thin"
      rounded="md"
      gap={1.5}
      py={2}
    >
      <Text
        color="fg.muted"
        fontSize="2xs"
        fontWeight="semibold"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("bardic")}
      </Text>
      {bardic ? (
        <SheetIconCheckbox
          checked
          icon={dieFaceIcons[bardic]}
          label={ti("die", bardic)}
          onCheckedChange={() => onChange(null)}
          palette={palette}
          size="lg"
        />
      ) : (
        <Popover.Root
          open={open}
          onOpenChange={(e) => setOpen(e.open)}
          positioning={{ placement: "bottom" }}
        >
          <Popover.Trigger asChild>
            <IconButton
              aria-label={t("bardic")}
              title={t("bardic")}
              variant="outline"
              size="xs"
              boxSize={size.control}
              rounded="sm"
              color={accent}
              borderColor={accent}
              cursor="pointer"
            />
          </Popover.Trigger>
          <Portal>
            <Popover.Positioner>
              <Popover.Content w="max-content" aria-label={t("bardic")}>
                <Popover.Arrow />
                <HStack gap={1.5} p={3}>
                  {bardicInspirationDieSchema.options.map((die) => (
                    <SheetIconCheckbox
                      key={die}
                      checked={false}
                      icon={dieFaceIcons[die]}
                      label={ti("die", die)}
                      palette={palette}
                      size="md"
                      onCheckedChange={() => {
                        setOpen(false);
                        onChange(die);
                      }}
                    />
                  ))}
                </HStack>
              </Popover.Content>
            </Popover.Positioner>
          </Portal>
        </Popover.Root>
      )}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  bardic: { en: "Bardic Inspiration", it: "Ispirazione Bardica" },
  die: { en: "Bardic Inspiration: <1>", it: "Ispirazione Bardica: <1>" },
};
