import { chakra, HStack, Icon } from "@chakra-ui/react";
import { HeartIcon, SkullIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { deathSavesSchema, type DeathSaves } from "~/models/character-sheets/character-sheet";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";

//------------------------------------------------------------------------------
// Death Saves Box Props
//------------------------------------------------------------------------------

type DeathSavesBoxProps = {
  deathSaves: DeathSaves;
  onChange: (value: DeathSaves) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Death Saves Box
//------------------------------------------------------------------------------

export default function DeathSavesBox({ deathSaves, onChange, palette }: DeathSavesBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);

  function toggle(row: keyof DeathSaves, index: number, checked: boolean) {
    const next: DeathSaves[typeof row] = [...deathSaves[row]];
    next[index] = checked;
    onChange({ ...deathSaves, [row]: next });
  }

  return (
    <SheetBox
      flexBasis={40}
      flexGrow={1}
      reset={{ label: t("reset"), onClick: () => onChange(deathSavesSchema.parse(undefined)) }}
      title={t("title")}
    >
      <HStack gap={1.5} justify="center" wrap="wrap">
        {(["successes", "failures"] as const).map((row) => (
          <HStack key={row} gap={0}>
            {deathSaves[row].map((checked, index) => (
              <chakra.button
                key={index}
                aria-label={ti(row, String(index + 1))}
                aria-pressed={checked}
                boxSize={5}
                color={checked ? { base: palette[800], _dark: palette[100] } : "fg.muted"}
                cursor="pointer"
                focusVisibleRing="inside"
                onClick={() => toggle(row, index, !checked)}
                type="button"
                _hover={{ bg: "bg.muted" }}
              >
                <Icon
                  as={row === "successes" ? HeartIcon : SkullIcon}
                  boxSize={4}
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
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  failures: { en: "Failure <1>", it: "Fallimento <1>" },
  reset: { en: "Reset death saves", it: "Azzera TS morte" },
  successes: { en: "Success <1>", it: "Successo <1>" },
  title: { en: "Death Saves", it: "TS morte" },
};
