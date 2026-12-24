import { chakra, HStack, Icon, Popover, Portal, VisuallyHidden } from "@chakra-ui/react";
import { DiamondIcon, PlusIcon, TriangleIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import Tooltip from "~/ui/tooltip";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Defense Pill Props
//------------------------------------------------------------------------------

type DefensePillProps = {
  children: ReactNode;
  defense?: CharacterDefense;
  onRemove: () => void;
  removeLabel: string;
};

//------------------------------------------------------------------------------
// Defense Pill
//------------------------------------------------------------------------------

export function DefensePill({ children, defense, onRemove, removeLabel }: DefensePillProps) {
  const { t } = useI18nLangContext(i18nContext);
  const immunity = defense === "immunity";
  const vulnerability = defense === "vulnerability";
  const label = defense ? t(defense) : undefined;

  return (
    <HStack
      bg="bg.panel"
      borderColor={defense ? defenseColor(defense) : "border"}
      borderWidth="thin"
      gap={1}
      h={7}
      pe={2}
      ps={1}
      rounded="full"
    >
      <chakra.button
        aria-label={removeLabel}
        boxSize={5}
        cursor="pointer"
        display="grid"
        onClick={onRemove}
        placeItems="center"
        rounded="full"
        type="button"
        _hover={{ bg: "bg.muted" }}
      >
        <Icon as={XIcon} boxSize={3} />
      </chakra.button>
      <chakra.span alignItems="center" display="inline-flex" fontSize="sm" gap={1}>
        {children}
        {defense && (
          <>
            <Tooltip content={label} showArrow>
              <Icon
                as={immunity ? DiamondIcon : TriangleIcon}
                aria-label={label}
                boxSize="0.67em"
                color={defenseColor(defense)}
                fill="currentColor"
                transform={vulnerability ? "rotate(180deg)" : undefined}
              />
            </Tooltip>
            <VisuallyHidden>{label}</VisuallyHidden>
          </>
        )}
      </chakra.span>
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Defense Color
//------------------------------------------------------------------------------

function defenseColor(defense: CharacterDefense) {
  if (defense === "immunity") return "fg.immunity";
  if (defense === "resistance") return "fg.advantage";
  return "fg.disadvantage";
}

//------------------------------------------------------------------------------
// Add Pill Props
//------------------------------------------------------------------------------

type AddPillProps = {
  children: ReactNode;
  label: string;
  width?: Popover.ContentProps["width"];
};

//------------------------------------------------------------------------------
// Add Pill
//------------------------------------------------------------------------------

export function AddPill({ children, label, width }: AddPillProps) {
  return (
    <Popover.Root lazyMount unmountOnExit>
      <Popover.Trigger asChild>
        <chakra.button
          alignItems="center"
          borderColor="border.emphasized"
          borderWidth="thin"
          cursor="pointer"
          display="flex"
          fontSize="sm"
          gap={1}
          h={7}
          px={2}
          rounded="full"
          type="button"
          _hover={{ bg: "bg.subtle" }}
          _open={{ bg: "bg.muted" }}
        >
          <Icon as={PlusIcon} boxSize={3.5} />
          {label}
        </chakra.button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content aria-label={label} maxW="90vw" width={width}>
            <Popover.Arrow />
            <Popover.Body maxH="70dvh" overflowY="auto">
              {children}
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

const i18nContext = {
  immunity: { en: "Immunity", it: "Immunità" },
  resistance: { en: "Resistance", it: "Resistenza" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
