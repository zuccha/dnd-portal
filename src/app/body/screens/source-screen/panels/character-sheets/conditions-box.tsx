import { Checkbox, HStack, NativeSelect, SimpleGrid, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";
import SheetStatusPopover from "./sheet-status-popover";

//------------------------------------------------------------------------------
// Conditions Box Props
//------------------------------------------------------------------------------

type ConditionsBoxProps = {
  active: string[];
  exhaustionLevel: number;
  immune: string[];
  onChange: (ids: string[], exhaustionLevel: number) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Conditions Box
//------------------------------------------------------------------------------

export default function ConditionsBox({
  active,
  exhaustionLevel,
  immune,
  onChange,
  palette,
}: ConditionsBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const options = useConditionOptions();
  const exhaustion = options.find(({ value }) => value === exhaustionId);
  const conditions = options.filter(({ value }) => value !== exhaustionId);
  const ids = active.filter((id) => id !== exhaustionId);
  const names = conditions.filter(({ value }) => ids.includes(value)).map(({ label }) => label);
  if (names.length < ids.length) names.push(t("missing"));
  if (exhaustionLevel > 0) names.push(`${exhaustion?.label ?? t("missing")} ${exhaustionLevel}`);
  const exhaustionImmune = immune.includes(exhaustionId);

  return (
    <SheetBox
      flexBasis={80}
      flexGrow={2}
      reset={{ label: t("reset_all"), onClick: () => onChange([], 0) }}
      title={t("title")}
    >
      <SheetStatusPopover summary={names.join(", ") || t("none")} title={t("title")}>
        {options.length === 0 && (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        )}
        <SimpleGrid columns={2} gap={2}>
          {conditions.map(({ label, value }) => {
            const checked = ids.includes(value);
            const disabled = immune.includes(value) && !checked;
            return (
              <Checkbox.Root
                key={value}
                checked={checked}
                cursor={disabled ? "not-allowed" : "pointer"}
                disabled={disabled}
                onCheckedChange={({ checked }) =>
                  onChange(
                    checked ? [...ids, value] : ids.filter((id) => id !== value),
                    exhaustionLevel,
                  )
                }
                size="sm"
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control
                  _checked={{
                    bg: { base: palette[800], _dark: palette[100] },
                    borderColor: "transparent",
                    color: "bg.panel",
                  }}
                >
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Label>{disabled ? ti("immune", label) : label}</Checkbox.Label>
              </Checkbox.Root>
            );
          })}
        </SimpleGrid>
        {exhaustion && (
          <HStack
            as="label"
            borderTopWidth="thin"
            fontSize="sm"
            justify="space-between"
            mt={3}
            pt={3}
          >
            {exhaustionImmune ? ti("immune", exhaustion.label) : exhaustion.label}
            <NativeSelect.Root
              disabled={exhaustionImmune && exhaustionLevel === 0}
              size="xs"
              w={16}
            >
              <NativeSelect.Field
                aria-label={exhaustion.label}
                onChange={(event) => onChange(ids, Number(event.target.value))}
                value={exhaustionLevel}
              >
                {[0, 1, 2, 3, 4, 5, 6].map((level) => (
                  <option key={level} value={level} disabled={exhaustionImmune && level > 0}>
                    {level}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </HStack>
        )}
      </SheetStatusPopover>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Exhaustion (SRD24 and PHB24)
//------------------------------------------------------------------------------

const exhaustionId = "59c0bb45-edcb-43be-b5e9-b8a3da981b03";

//------------------------------------------------------------------------------
// Condition Resources
//------------------------------------------------------------------------------

const { useResourceOptions: useConditionOptions } = creatureConditionStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  empty: { en: "No conditions available.", it: "Nessuna condizione disponibile." },
  immune: { en: "<1> (immune)", it: "<1> (immune)" },
  missing: { en: "Unavailable condition", it: "Condizione non disponibile" },
  none: { en: "None", it: "Nessuna" },
  reset_all: { en: "Clear all conditions", it: "Azzera tutte le condizioni" },
  title: { en: "Conditions", it: "Condizioni" },
};
