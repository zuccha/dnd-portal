import { chakra, HStack, Popover, Portal, Separator, VStack } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  proficiencyLevels,
  type ProficiencyTarget,
} from "~/models/character-sheets/quick-proficiency";
import Button from "~/ui/button";
import ProficiencyMarker from "./proficiency-marker";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Proficiency Popover Props
//------------------------------------------------------------------------------

type ProficiencyPopoverProps = {
  editor: StatisticControls;
  label: string;
  proficiency: number | undefined;
  target: ProficiencyTarget;
};

//------------------------------------------------------------------------------
// Proficiency Popover
//------------------------------------------------------------------------------

export default function ProficiencyPopover({
  editor,
  label,
  proficiency,
  target,
}: ProficiencyPopoverProps) {
  const { t } = useI18nLangContext(labels);
  const [open, setOpen] = useState(false);
  const openAdvanced = useRef(false);
  const { palette } = editor;
  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(details) => {
        if (details.open) openAdvanced.current = false;
        setOpen(details.open);
      }}
      onExitComplete={() => {
        if (!openAdvanced.current) return;
        openAdvanced.current = false;
        editor.open(target);
      }}
      positioning={{ placement: "bottom-start" }}
    >
      <Popover.Trigger asChild>
        <chakra.button
          type="button"
          cursor="pointer"
          focusVisibleRing="outside"
          display="inline-flex"
          aria-label={label}
        >
          <ProficiencyMarker palette={palette} proficiency={proficiency} />
        </chakra.button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="fit-content">
            <Popover.Body p={0}>
              <VStack align="stretch" gap={0} separator={<Separator />}>
                <Popover.Title fontSize="xs" px={4} py={3}>
                  {label}
                </Popover.Title>
                <VStack align="stretch" gap={1} p={2}>
                  {Object.entries(proficiencyLevels).map(([key, level]) => {
                    const selected = level === proficiency;
                    return (
                      <Button
                        key={key}
                        size="xs"
                        variant="ghost"
                        justifyContent="start"
                        aria-pressed={selected}
                        bgColor={selected ? "bg.emphasized" : "transparent"}
                        _hover={{ bgColor: "bg.muted", color: "fg" }}
                        onClick={() => {
                          if (!selected) editor.setProficiency(target, level);
                          setOpen(false);
                        }}
                      >
                        <ProficiencyMarker palette={palette} proficiency={level} />
                        {t(key)}
                      </Button>
                    );
                  })}
                </VStack>
                <HStack justify="space-between" p={2}>
                  <Button
                    size="xs"
                    variant="ghost"
                    disabled={!editor.hasQuickProficiency(target)}
                    onClick={() => {
                      editor.setProficiency(target, null);
                      setOpen(false);
                    }}
                  >
                    {t("restore")}
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      openAdvanced.current = true;
                      setOpen(false);
                    }}
                  >
                    {t("advanced")}
                  </Button>
                </HStack>
              </VStack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  advanced: { en: "Advanced", it: "Avanzate" },
  expertise: { en: "Expertise", it: "Maestria" },
  half: { en: "Half Proficiency", it: "Mezza Competenza" },
  none: { en: "Not Proficient", it: "Non Competente" },
  proficient: { en: "Proficiency", it: "Competenza" },
  restore: { en: "Restore", it: "Ripristina" },
};
