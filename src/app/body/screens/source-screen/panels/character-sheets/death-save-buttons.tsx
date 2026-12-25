import { chakra, HStack, Icon } from "@chakra-ui/react";
import { HeartIcon, SkullIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { DeathSaves } from "~/models/character-sheets/character-sheet";
import type { Palette } from "~/utils/palette";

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
              boxSize={3}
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
              <Icon
                as={row === "successes" ? HeartIcon : SkullIcon}
                boxSize={3}
                fill={checked ? "currentColor" : "none"}
              >
                {checked && row === "failures" && (
                  <chakra.g fill="bg.panel" stroke="none">
                    <circle cx={9} cy={12} r={2} />
                    <circle cx={15} cy={12} r={2} />
                    <path d="M12 15 10.5 18h3Z" />
                  </chakra.g>
                )}
              </Icon>
            </chakra.button>
          ))}
        </HStack>
      ))}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  failures: { en: "Failure <1>", it: "Fallimento <1>" },
  successes: { en: "Success <1>", it: "Successo <1>" },
  title: { en: "Death Saves", it: "TS morte" },
};
