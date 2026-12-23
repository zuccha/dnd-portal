import {
  Checkbox,
  HStack,
  Icon,
  NativeSelect,
  SimpleGrid,
  Text,
  VisuallyHidden,
} from "@chakra-ui/react";
import { DiamondIcon, TriangleIcon } from "lucide-react";
import { Fragment } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";
import SheetStatusPopover from "./sheet-status-popover";

//------------------------------------------------------------------------------
// Conditions Box Props
//------------------------------------------------------------------------------

type ConditionsBoxProps = {
  active: CharacterSheet["conditions"];
  defenses: CharacterSheet["condition_defenses"];
  onChange: (conditions: CharacterSheet["conditions"]) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Conditions Box
//------------------------------------------------------------------------------

export default function ConditionsBox({ active, defenses, onChange, palette }: ConditionsBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const options = useConditionOptions().map(({ label, value }) => ({
    displayLabel: <ConditionLabel defense={defenses[value]} label={label} />,
    id: value,
    label,
    level: active.find(({ condition_id }) => condition_id === value)?.level ?? 0,
    maxLevel: getResource(value)?.max_level ?? 1,
  }));
  const binary = options.filter(({ maxLevel }) => maxLevel === 1);
  const graded = options.filter(({ maxLevel }) => maxLevel > 1);
  const selected = options.filter(({ level }) => level > 0);

  function setLevel(id: string, level: number) {
    const next = active.filter(({ condition_id }) => condition_id !== id);
    if (level > 0) next.push({ condition_id: id, level });
    onChange(next);
  }

  const summary = selected.map(({ displayLabel, id, level, maxLevel }, index) => (
    <Fragment key={id}>
      {index > 0 && ", "}
      {displayLabel}
      {maxLevel > 1 && ` ${level}`}
    </Fragment>
  ));
  if (selected.length < active.length) {
    summary.push(
      <Fragment key="missing">
        {selected.length > 0 && ", "}
        {t("missing")}
      </Fragment>,
    );
  }

  return (
    <SheetBox
      flexBasis={80}
      flexGrow={2}
      reset={{ label: t("reset_all"), onClick: () => onChange([]) }}
      title={t("title")}
    >
      <SheetStatusPopover summary={summary.length ? summary : t("none")} title={t("title")}>
        {options.length === 0 && (
          <Text color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        )}
        <SimpleGrid columns={2} gap={2}>
          {binary.map(({ displayLabel, id, level }) => (
            <Checkbox.Root
              key={id}
              checked={level > 0}
              cursor="pointer"
              onCheckedChange={({ checked }) => setLevel(id, checked ? 1 : 0)}
              size="sm"
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control
                cursor="pointer"
                _checked={{
                  bg: { base: palette[800], _dark: palette[100] },
                  borderColor: "transparent",
                  color: "bg.panel",
                }}
              >
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Checkbox.Label cursor="pointer">{displayLabel}</Checkbox.Label>
            </Checkbox.Root>
          ))}
        </SimpleGrid>
        {graded.map(({ displayLabel, id, label, level, maxLevel }) => (
          <HStack
            key={id}
            as="label"
            borderTopWidth="thin"
            fontSize="sm"
            justify="space-between"
            mt={3}
            pt={3}
          >
            {displayLabel}
            <NativeSelect.Root size="xs" w={16}>
              <NativeSelect.Field
                aria-label={label}
                onChange={(event) => setLevel(id, Number(event.target.value))}
                value={level}
              >
                {Array.from({ length: maxLevel + 1 }, (_, n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </HStack>
        ))}
      </SheetStatusPopover>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Condition Label Props
//------------------------------------------------------------------------------

type ConditionLabelProps = {
  defense: CharacterSheet["condition_defenses"][string] | undefined;
  label: string;
};

//------------------------------------------------------------------------------
// Condition Label
//------------------------------------------------------------------------------

function ConditionLabel({ defense, label }: ConditionLabelProps) {
  const { t } = useI18nLangContext(i18nContext);
  if (!defense) return label;
  const description = t(defense);
  const immune = defense === "immunity";

  return (
    <Text
      as="span"
      display="inline-flex"
      alignItems="center"
      gap={1}
      color={immune ? "fg.muted" : undefined}
    >
      {label}
      <Tooltip content={description}>
        <Icon
          as={immune ? DiamondIcon : TriangleIcon}
          boxSize="0.67em"
          color={defense === "vulnerability" ? "fg.error" : "fg.success"}
          fill="currentColor"
          transform={defense === "vulnerability" ? "rotate(180deg)" : undefined}
        />
      </Tooltip>
      <VisuallyHidden>{description}</VisuallyHidden>
    </Text>
  );
}

//------------------------------------------------------------------------------
// Condition Resources
//------------------------------------------------------------------------------

const { getResource, useResourceOptions: useConditionOptions } = creatureConditionStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  empty: { en: "No conditions available.", it: "Nessuna condizione disponibile." },
  immunity: { en: "Immune", it: "Immune" },
  missing: { en: "Unavailable condition", it: "Condizione non disponibile" },
  none: { en: "None", it: "Nessuna" },
  reset_all: { en: "Clear all conditions", it: "Azzera tutte le condizioni" },
  resistance: {
    en: "Resistance: Advantage on rolls to resist or end this condition.",
    it: "Resistenza: Vantaggio ai tiri per resistere a questa condizione o porvi fine.",
  },
  title: { en: "Conditions", it: "Condizioni" },
  vulnerability: {
    en: "Vulnerability: Disadvantage on rolls to resist or end this condition.",
    it: "Vulnerabilità: Svantaggio ai tiri per resistere a questa condizione o porvi fine.",
  },
};
