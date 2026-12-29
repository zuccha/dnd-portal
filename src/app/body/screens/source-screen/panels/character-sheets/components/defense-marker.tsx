import { Icon } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import Tooltip from "~/ui/tooltip";
import { ImmunityIcon, ResistanceIcon, VulnerabilityIcon } from "./defense-icons";

//------------------------------------------------------------------------------
// Defense Marker Props
//------------------------------------------------------------------------------

type DefenseMarkerProps = { defense: CharacterDefense; size?: string };

//------------------------------------------------------------------------------
// Defense Marker
//------------------------------------------------------------------------------

export default function DefenseMarker({ defense, size = "0.67em" }: DefenseMarkerProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <Tooltip content={t(defense)} showArrow>
      <Icon as={icons[defense]} aria-label={t(defense)} boxSize={size} color={`fg.${defense}`} />
    </Tooltip>
  );
}

//------------------------------------------------------------------------------
// Defense Icons
//------------------------------------------------------------------------------

const icons = {
  immunity: ImmunityIcon,
  resistance: ResistanceIcon,
  vulnerability: VulnerabilityIcon,
};

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  immunity: { en: "Immunity", it: "Immunità" },
  resistance: { en: "Resistance", it: "Resistenza" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
