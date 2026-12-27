import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { speciesStore } from "~/models/resources/species/species-store";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";

//------------------------------------------------------------------------------
// Species Box Props
//------------------------------------------------------------------------------

type SpeciesBoxProps = { id: string };

//------------------------------------------------------------------------------
// Species Box
//------------------------------------------------------------------------------

export default function SpeciesBox({ id }: SpeciesBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const species = useLocalizedSpecies(id);

  return (
    <SheetBox title={ti("species", species?.name ?? t("missing"))}>
      <SheetDescription text={species?.description ?? ""} />
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Species Store
//------------------------------------------------------------------------------

const { useLocalizedResource: useLocalizedSpecies } = speciesStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  missing: { en: "Unavailable", it: "Non disponibile" },
  species: { en: "Species: <1>", it: "Specie: <1>" },
};
