import { HStack, Span, useMediaQuery } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { Fragment } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterDefense } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { creatureConditionStore } from "~/models/resources/creature-conditions/creature-condition-store";
import { damageTypeStore } from "~/models/resources/damage-types/damage-type-store";
import IconButton from "~/ui/icon-button";
import DefenseLabel from "./defense-label";
import DefenseMarker from "./defense-marker";

//------------------------------------------------------------------------------
// Defense Summary Props
//------------------------------------------------------------------------------

type DefenseSummaryProps = {
  onEdit: () => void;
  sources: ComputedCharacterSheet["defense_sources"];
};

//------------------------------------------------------------------------------
// Defense Summary
//------------------------------------------------------------------------------

export default function DefenseSummary({ onEdit, sources }: DefenseSummaryProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const damageOptions = useDamageTypeOptions();
  const conditionOptions = useConditionOptions();

  function names(
    defense: CharacterDefense,
    entries: DefenseSummaryProps["sources"]["damage_defenses"],
    options: { label: string; value: string }[],
    all: string,
  ) {
    const matches = new Set(Object.values(entries).filter((entry) => entry.operation === defense));
    return Array.from(matches, (entry) => {
      const excluded =
        entry.value === "all"
          ? options.filter((o) => entries[o.value] !== entry).map((o) => o.label)
          : [];
      const list = new Intl.ListFormat(lang).format(excluded);
      const short = excluded.length > 3;
      const text =
        entry.value !== "all"
          ? (options.find((o) => o.value === entry.value)?.label ?? t("missing"))
          : excluded.length
            ? `${all} ${t("except")} ${short ? excluded.length : list}`
            : all;
      return { entry, list, short, text };
    })
      .sort((a, b) => a.text.localeCompare(b.text, lang))
      .map(({ entry, list, short, text }, i) => (
        <Fragment key={entry.value}>
          {i > 0 && ", "}
          <DefenseLabel
            circumstance={"circumstance" in entry.origin ? entry.origin.circumstance : undefined}
            exclusions={short ? list : undefined}
          >
            {text}
          </DefenseLabel>
        </Fragment>
      ));
  }
  const empty =
    !Object.keys(sources.damage_defenses).length && !Object.keys(sources.condition_defenses).length;
  return (
    <HStack
      justify="center"
      wrap="wrap"
      columnGap={4}
      rowGap={1}
      className="group"
      position="relative"
      minH={8}
      px={8}
      py={1.5}
      fontSize="xs"
    >
      {empty && <Span color="fg.muted">{t("empty")}</Span>}
      <IconButton
        Icon={PencilIcon}
        label={t("edit")}
        aria-label={t("edit")}
        onClick={onEdit}
        position="absolute"
        insetEnd={1}
        size="2xs"
        variant="ghost"
        cursor="pointer"
        opacity={hover ? 0 : 1}
        _groupHover={{ opacity: 1 }}
        _groupFocusWithin={{ opacity: 1 }}
      />
      {(["vulnerability", "resistance", "immunity"] as const).map((defense) => {
        const damages = names(defense, sources.damage_defenses, damageOptions, t("all"));
        const conditions = names(
          defense,
          sources.condition_defenses,
          conditionOptions,
          t("conditions"),
        );
        if (!damages.length && !conditions.length) return null;
        return (
          <HStack key={defense} gap={1} minW={0}>
            <DefenseMarker defense={defense} size="1.15em" />
            <Span>
              {damages}
              {damages.length > 0 && conditions.length > 0 && " • "}
              {conditions}
            </Span>
          </HStack>
        );
      })}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Damage Types
//------------------------------------------------------------------------------

const { useResourceOptions: useDamageTypeOptions } = damageTypeStore;

//------------------------------------------------------------------------------
// Conditions
//------------------------------------------------------------------------------

const { useResourceOptions: useConditionOptions } = creatureConditionStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  all: { en: "All damage", it: "Tutti i danni" },
  conditions: { en: "All conditions", it: "Tutte le condizioni" },
  edit: { en: "Edit defenses", it: "Modifica difese" },
  empty: { en: "No Defenses", it: "Nessuna Difesa" },
  except: { en: "except", it: "tranne" },
  missing: { en: "Unavailable", it: "Non disponibile" },
};
