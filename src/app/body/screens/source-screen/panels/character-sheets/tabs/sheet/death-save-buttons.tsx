import { chakra, HStack, Icon } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { DeathSaves } from "~/models/character-sheets/character-sheet";
import type { Palette } from "~/utils/palette";
import {
  DeathSaveHeartFilledIcon,
  DeathSaveHeartOutlineIcon,
  DeathSaveSkullFilledIcon,
  DeathSaveSkullOutlineIcon,
} from "./death-save-icons";

//------------------------------------------------------------------------------
// Death Save Buttons Props
//------------------------------------------------------------------------------

type DeathSaveButtonsProps = {
  deathSaves: DeathSaves;
  onChange: (value: DeathSaves) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Death Save Buttons
//------------------------------------------------------------------------------

export default function DeathSaveButtons({ deathSaves, onChange, palette }: DeathSaveButtonsProps) {
  const { t, ti } = useI18nLangContext(i18nContext);

  function toggle(row: keyof DeathSaves, index: number, checked: boolean) {
    const next: DeathSaves[typeof row] = [...deathSaves[row]];
    next[index] = checked;
    onChange({ ...deathSaves, [row]: next });
  }

  return (
    <HStack aria-label={t("title")} role="group" gap={1}>
      {(["successes", "failures"] as const).map((row) => (
        <HStack key={row} gap={0}>
          {deathSaves[row].map((checked, index) => (
            <chakra.button
              key={index}
              aria-label={ti(row, String(index + 1))}
              aria-pressed={checked}
              boxSize={3.5}
              color={checked ? { base: palette[800], _dark: palette[100] } : "fg.muted"}
              cursor="pointer"
              display="grid"
              focusVisibleRing="inside"
              onClick={() => toggle(row, index, !checked)}
              placeItems="center"
              p={0}
              type="button"
              _hover={{ bg: "bg.muted" }}
            >
              <Icon as={deathSaveIcons[row][Number(checked)]} boxSize={3.5} />
            </chakra.button>
          ))}
        </HStack>
      ))}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Death Save Icons
//------------------------------------------------------------------------------

const deathSaveIcons = {
  failures: [DeathSaveSkullOutlineIcon, DeathSaveSkullFilledIcon],
  successes: [DeathSaveHeartOutlineIcon, DeathSaveHeartFilledIcon],
} as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  failures: { en: "Failure <1>", it: "Fallimento <1>" },
  successes: { en: "Success <1>", it: "Successo <1>" },
  title: { en: "Death Saves", it: "TS morte" },
};
