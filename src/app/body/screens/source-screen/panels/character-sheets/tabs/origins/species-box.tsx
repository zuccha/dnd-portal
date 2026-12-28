import { VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { speciesStore } from "~/models/resources/species/species-store";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import SheetBenefits from "../../components/sheet-benefits";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import SheetResourceName from "../../components/sheet-resource-name";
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
  const { lang, t } = useI18nLangContext(i18nContext);
  const species = useSpecies(origin.id);
  const [system] = useI18nSystem();
  const context = { lang, system };
  const interpolate = useChoiceText(lang);
  const sizes = useCreatureSizeOptions().filter((o) => species?.sizes.includes(o.value));
  const description = interpolate(
    localizeResourceText(species?.description, context),
    computed.choices,
  );

  const title = (
    <>
      {t("species")}: {species ? <SheetResourceName resource={species} /> : t("missing")}
    </>
  );
  const entries = species?.benefits ?? [];
  return (
    <SheetBox title={title}>
      <VStack align="stretch" gap={0} divideY="thin">
        {description && <SheetDescription text={description} />}
        {sizes.length > 1 && (
          <SheetDescription
            text={`**${t("size")}.** ${sizes.find((o) => o.value === origin.size)?.label ?? "—"}`}
          />
        )}
        <SheetBenefits
          benefits={computed.species_benefits}
          choices={computed.choices}
          entries={entries}
        />
      </VStack>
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
  missing: { en: "Unavailable", it: "Non disponibile" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species", it: "Specie" },
};
