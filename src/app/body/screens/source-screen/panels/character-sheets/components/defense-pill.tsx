import { chakra, HStack, Icon, Popover, Portal, VisuallyHidden } from "@chakra-ui/react";
import { PlusIcon, XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { I18nString } from "~/i18n/i18n-string";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import Tooltip from "~/ui/tooltip";
import { ImmunityIcon, ResistanceIcon, VulnerabilityIcon } from "./defense-icons";
import DefenseLabel from "./defense-label";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Defense Pill Props
//------------------------------------------------------------------------------

type DefensePillProps = {
  children: ReactNode;
  circumstance?: I18nString;
  defense?: CharacterDefense;
  exclusions?: string;
  onRemove?: () => void;
  removeLabel?: string;
};

//------------------------------------------------------------------------------
// Defense Pill
//------------------------------------------------------------------------------

export function DefensePill({
  children,
  circumstance,
  defense,
  exclusions,
  onRemove,
  removeLabel,
}: DefensePillProps) {
  const { t } = useI18nLangContext(i18nContext);
  const label = defense ? t(defense) : undefined;
  const DefenseIcon = defense ? defenseIcons[defense] : undefined;

  return (
    <HStack
      bg="bg.panel"
      borderColor={defense ? defenseColor(defense) : "border"}
      borderWidth="thin"
      gap={1}
      h={7}
      pe={2}
      ps={onRemove ? 1 : 2}
      rounded="full"
    >
      {onRemove && (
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
      )}
      <chakra.span alignItems="center" display="inline-flex" fontSize="sm" gap={1}>
        <DefenseLabel circumstance={circumstance} exclusions={exclusions}>
          {children}
        </DefenseLabel>
        {defense && (
          <>
            <Tooltip content={label} showArrow>
              <Icon
                as={DefenseIcon}
                aria-label={label}
                boxSize="0.67em"
                color={defenseColor(defense)}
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
// Defense Icons
//------------------------------------------------------------------------------

const defenseIcons = {
  immunity: ImmunityIcon,
  resistance: ResistanceIcon,
  vulnerability: VulnerabilityIcon,
};

//------------------------------------------------------------------------------
// Defense Color
//------------------------------------------------------------------------------

function defenseColor(defense: CharacterDefense) {
  if (defense === "immunity") return "fg.immunity";
  if (defense === "resistance") return "fg.resistance";
  return "fg.vulnerability";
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
