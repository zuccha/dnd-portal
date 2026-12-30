import { Box, Text, VStack, useMediaQuery } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ChoiceIssue } from "~/models/character-sheets/choices/issues";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { speciesStore } from "~/models/resources/species/species-store";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import ChoiceDescription from "../../components/choice-description";
import ChoiceWarning from "../../components/choice-warning";
import SheetBenefits from "../../components/sheet-benefits";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import SheetResourceName from "../../components/sheet-resource-name";

//------------------------------------------------------------------------------
// Species Box Props
//------------------------------------------------------------------------------

type SpeciesBoxProps = {
  computed: ComputedCharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
  origin: CharacterSheet["species"];
  issues: ChoiceIssue[];
  onEdit: (firstIncomplete?: boolean) => void;
};

//------------------------------------------------------------------------------
// Species Box
//------------------------------------------------------------------------------

export default function SpeciesBox({
  computed,
  origin,
  onChange,
  issues,
  onEdit,
  palette,
}: SpeciesBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const species = useSpecies(origin?.id ?? "");
  const [system] = useI18nSystem();
  const context = { lang, system };
  const sizes = useCreatureSizeOptions().filter((o) => species?.sizes.includes(o.value));
  const selectedSize = sizes.find((o) => o.value === origin?.size)?.label;
  const description = localizeResourceText(species?.description, context);

  const title = (
    <>
      {t("species")}:{" "}
      {species ? <SheetResourceName resource={species} /> : origin ? t("missing") : "—"}
      <ChoiceWarning issues={issues} onClick={() => onEdit(true)} />
    </>
  );
  const entries = species?.benefits ?? [];
  return (
    <SheetBox
      title={title}
      actions={
        <IconButton
          Icon={PencilIcon}
          label={t("edit")}
          aria-label={t("edit")}
          position="absolute"
          insetEnd={1}
          size="2xs"
          variant="ghost"
          cursor="pointer"
          opacity={hover ? 0 : 1}
          _groupHover={{ opacity: 1 }}
          _groupFocusWithin={{ opacity: 1 }}
          onClick={() => onEdit()}
        />
      }
    >
      <VStack align="stretch" gap={0} divideY="thin" divideColor="border">
        {description && <ChoiceDescription text={description} answers={computed.choices} />}
        {sizes.length > 1 && (
          <Box p={3}>
            <Text fontSize="sm" fontWeight="semibold" mb={1}>
              {t("size")}
            </Text>
            <SheetDescription
              unpadded
              selections={[
                {
                  complete: !!selectedSize,
                  key: "size",
                  value: selectedSize || sizes.map((s) => s.label).join(" / "),
                },
              ]}
              text="[[#size]]."
            />
          </Box>
        )}
        <SheetBenefits
          activatableBenefits={computed.activatable_benefits}
          onChange={onChange}
          palette={palette}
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
  edit: { en: "Edit species", it: "Modifica specie" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  size: { en: "Size", it: "Taglia" },
  species: { en: "Species", it: "Specie" },
};
