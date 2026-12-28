import { Box } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import { orderedEntries } from "~/models/character-sheets/benefits/list";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { speciesStore } from "~/models/resources/species/species-store";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import { useChoiceText } from "../../use-choice-text";

//------------------------------------------------------------------------------
// Species Box Props
//------------------------------------------------------------------------------

type SpeciesBoxProps = {
  computed: ComputedCharacterSheet;
  origin: NonNullable<CharacterSheet["species"]>;
};

//------------------------------------------------------------------------------
// Species Box
//------------------------------------------------------------------------------

export default function SpeciesBox({ computed, origin }: SpeciesBoxProps) {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const species = useSpecies(origin.id);
  const [system] = useI18nSystem();
  const context = { lang, system };
  const interpolate = useChoiceText(lang);
  const sizes = useCreatureSizeOptions().filter((o) => species?.sizes.includes(o.value));
  const description = interpolate(
    localizeResourceText(species?.description, context),
    computed.choices,
  );

  const entries = species?.benefits ?? [];
  function renderBenefit(id: string) {
    const b = computed.species_benefits.find((item) => item.id === id);
    if (!b) return null;
    const name = localizeResourceText(b.name, context);
    const title =
      b.unlock_level === null ? name : `${name} (${ti("level", String(b.unlock_level))})`;
    const body = interpolate(localizeResourceText(b.description, context), computed.choices);
    return (
      <Box
        key={b.id}
        ps={b.requires_option ? 4 : 0}
        opacity={b.unlock_level === null ? undefined : 0.6}
      >
        <SheetDescription text={`${title ? `**${title}.** ` : ""}${body}`} />
      </Box>
    );
  }
  return (
    <SheetBox title={ti("species", localizeResourceText(species?.name, context) || t("missing"))}>
      {description && <SheetDescription text={description} />}
      {sizes.length > 1 && (
        <SheetDescription
          text={`**${t("size")}.** ${sizes.find((o) => o.value === origin.size)?.label ?? "—"}`}
        />
      )}
      {orderedEntries(entries).map((entry) => {
        if (entry.type === "benefit") return renderBenefit(entry.value.id);
        const resolved = computed.choices.find((answer) => answer.choice.id === entry.value.id);
        if (!resolved) return null;
        const { choice, status } = resolved;
        if (status === "inactive") return null;
        const title = localizeResourceText(choice.name, context) || choice.key;
        const selection = interpolate(`[[#${choice.key}]]`, computed.choices, "name");
        const fields = choice.type === "explicit" ? choice.fields : [];
        const details = fields.flatMap((field) => {
          const value = interpolate(`[[#${choice.key}:${field.key}]]`, computed.choices, "name");
          const label = localizeResourceText(field.name, context) || field.key;
          return value ? [`${label}: ${value}`] : [];
        });
        const suffix = details.length ? ` (${details.join("; ")})` : "";
        const description = localizeResourceText(choice.description, context);
        const marker = `[[#${choice.key}]]`;
        const body = interpolate(
          description,
          computed.choices,
          "name",
          selection ? choice.key : undefined,
        );
        const answer = selection && !body.includes(marker) ? `${marker}${suffix}.` : body;
        return (
          <Box key={choice.id} ps={choice.requires_option ? 4 : 0}>
            <SheetDescription
              selections={selection ? [{ key: choice.key, value: selection }] : undefined}
              text={`**${title}.** ${answer}`}
            />
          </Box>
        );
      })}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Species Store
//------------------------------------------------------------------------------

const { useResource: useSpecies } = speciesStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  level: { en: "Level <1>", it: "Livello <1>" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species: <1>", it: "Specie: <1>" },
};
