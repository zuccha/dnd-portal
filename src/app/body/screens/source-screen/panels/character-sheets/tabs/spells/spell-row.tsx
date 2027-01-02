import { Center, chakra, HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Spell } from "~/models/resources/spells/spell";
import { spellStore } from "~/models/resources/spells/spell-store";
import { useTranslateCreatureAbilityShort } from "~/models/types/creature-ability";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetDescription from "../../components/sheet-description";

//------------------------------------------------------------------------------
// Spell Row Props
//------------------------------------------------------------------------------

type SpellRowProps = {
  expanded: boolean;
  grant: ComputedCharacterSheet["spells"][number];
  name: string;
  onToggle: () => void;
  origin: string;
  palette: Palette;
  resource: Spell | undefined;
};

//------------------------------------------------------------------------------
// Spell Row
//------------------------------------------------------------------------------

export default function SpellRow({
  expanded,
  grant,
  name,
  onToggle,
  origin,
  palette,
  resource,
}: SpellRowProps) {
  const { lang, t } = useI18nLangContext(labels);
  const abilityLabel = useTranslateCreatureAbilityShort(lang);
  const spell = useSpell(grant.spell_id);
  const accent = { base: palette[800], _dark: palette[100] };
  const abilities = grant.casting_options
    .map(({ ability }) => ability && abilityLabel(ability))
    .filter(Boolean);
  const casting = grant.casting_options
    .map(({ ability, attack_bonus, save_dc }) =>
      [
        ability && abilityLabel(ability),
        save_dc !== undefined && `${t("dc")} ${save_dc}`,
        attack_bonus !== undefined && `${t("attack")} ${formatSigned(attack_bonus)}`,
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .filter(Boolean)
    .join(" / ");
  return (
    <>
      <chakra.tr
        bg="bg.panel"
        borderWidth="thin"
        cursor="pointer"
        _hover={{ bg: "bg.muted" }}
        onClick={onToggle}
      >
        <chakra.td px={3} py={2} fontWeight="semibold">
          <chakra.button type="button" cursor="pointer" textAlign="start" aria-expanded={expanded}>
            {name}
          </chakra.button>
        </chakra.td>
        <chakra.td px={2} py={2}>
          {abilities.join(" / ") || "—"}
        </chakra.td>
        <chakra.td px={2} py={2}>
          {spell?.casting_time.value || "—"}
        </chakra.td>
        <chakra.td px={2} py={2} whiteSpace="nowrap">
          {resource && resource.has_ritual && (
            <Indicator
              active={resource.has_ritual}
              color={accent}
              label={t("has_ritual")}
              letter="R"
            />
          )}
        </chakra.td>
        <chakra.td px={2} py={2}>
          {spell?.range.value || "—"}
        </chakra.td>
        <chakra.td px={2} py={2}>
          {spell?.duration.value || "—"}
        </chakra.td>
        <chakra.td px={2} py={2} whiteSpace="nowrap">
          {resource && resource.has_concentration && (
            <Indicator
              active={resource.has_concentration}
              color={accent}
              label={t("has_concentration")}
              letter="C"
            />
          )}
        </chakra.td>
        <chakra.td px={2} py={2} whiteSpace="nowrap">
          <HStack gap={0.5}>
            {indicators.map(([letter, field]) => (
              <Indicator
                active={!!resource?.[field]}
                color={accent}
                key={field}
                label={t(field)}
                letter={letter}
              />
            ))}
          </HStack>
        </chakra.td>
        <chakra.td px={2} py={2}>
          {origin}
        </chakra.td>
      </chakra.tr>
      {expanded && (
        <chakra.tr bg="bg.panel" borderWidth="thin">
          <chakra.td colSpan={9} px={4}>
            <VStack align="stretch" px={3} py={2} gap={2}>
              <Text fontWeight="semibold">
                {[spell?.descriptor, casting].filter(Boolean).join(" · ")}
              </Text>
              {grant.notes?.[lang] && <Text fontStyle="italic">{grant.notes[lang]}</Text>}
              {spell?.materials.value && (
                <Text>
                  {spell.materials.label}: {spell.materials.value}
                </Text>
              )}
              {spell ? (
                <SheetDescription unpadded text={spell.description} />
              ) : (
                <Text color="fg.muted">{t("missing")}</Text>
              )}
            </VStack>
          </chakra.td>
        </chakra.tr>
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Indicator
//------------------------------------------------------------------------------

function Indicator({
  active,
  color,
  label,
  letter,
}: {
  active: boolean;
  color: string | { base: string; _dark: string };
  label: string;
  letter: string;
}) {
  return (
    <Center
      aria-label={label}
      title={label}
      boxSize={5}
      rounded="sm"
      borderWidth="thin"
      borderColor={active ? color : "border.emphasized"}
      bg={active ? color : "transparent"}
      color={active ? "bg.panel" : "fg.muted"}
      fontSize="2xs"
      fontWeight="bold"
    >
      {letter}
    </Center>
  );
}

//------------------------------------------------------------------------------
// Spell Store
//------------------------------------------------------------------------------

const { useLocalizedResource: useSpell } = spellStore;

//------------------------------------------------------------------------------
// Spell Indicators
//------------------------------------------------------------------------------

const indicators = [
  ["V", "is_verbal"],
  ["S", "is_somatic"],
  ["M", "is_material"],
] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  attack: { en: "Attack", it: "Attacco" },
  dc: { en: "DC", it: "CD" },
  has_concentration: { en: "Concentration", it: "Concentrazione" },
  has_ritual: { en: "Ritual", it: "Rituale" },
  is_material: { en: "Material", it: "Materiale" },
  is_somatic: { en: "Somatic", it: "Somatica" },
  is_verbal: { en: "Verbal", it: "Verbale" },
  missing: {
    en: "Spell unavailable in the selected source.",
    it: "Incantesimo non disponibile nella fonte selezionata.",
  },
};
