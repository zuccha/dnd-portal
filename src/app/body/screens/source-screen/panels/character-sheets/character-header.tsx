import { Avatar, Box, Heading, HStack, Separator, Stack, Text, VStack } from "@chakra-ui/react";
import { RotateCcwIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import { useFormatGrams } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { backgroundStore } from "~/models/resources/backgrounds/background-store";
import { speciesStore } from "~/models/resources/species/species-store";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import CharacterClasses from "./character-classes";
import SheetResourceName from "./sheet-resource-name";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Character Header Props
//------------------------------------------------------------------------------

type CharacterHeaderProps = {
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onReset: () => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Header
//------------------------------------------------------------------------------

export default function CharacterHeader({
  character,
  computed,
  onReset,
  palette,
}: CharacterHeaderProps) {
  const { t, tpi } = useI18nLangContext(i18nContext);
  const formatHeight = useFormatCm();
  const formatWeight = useFormatGrams();
  const { age, height_cm, image_url, name, weight_g } = character;

  const fields = [
    { label: t("age"), value: age === undefined ? "-" : tpi("years", age, String(age)) },
    { label: t("height"), value: height_cm === undefined ? "-" : formatHeight(height_cm) },
    { label: t("weight"), value: weight_g === undefined ? "-" : formatWeight(weight_g) },
  ];

  return (
    <HStack as="header" bg="bg.panel" borderWidth="thin" gap={8} px={4} py={3} rounded="md">
      <Avatar.Root
        bg={palette[50]}
        borderColor={palette[800]}
        borderWidth="medium"
        boxSize={20}
        color={palette[800]}
        hideBelow="md"
      >
        <Avatar.Fallback fontSize="4xl" fontWeight="semibold">
          {Array.from(name)[0]}
        </Avatar.Fallback>
        {image_url && <Avatar.Image alt={name} src={image_url} />}
      </Avatar.Root>
      <Stack
        align={{ base: "start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={{ base: 1.5, md: 8 }}
        minW={0}
        separator={<Separator alignSelf="stretch" hideBelow="md" orientation="vertical" />}
      >
        <VStack align="start" gap={1.5} minW={0}>
          <Heading
            as="h1"
            fontFamily="body"
            fontSize={{ base: "2xl", md: "3xl" }}
            fontWeight="semibold"
            lineHeight="shorter"
            overflowWrap="anywhere"
          >
            {name}
          </Heading>
          <HStack
            columnGap={{ base: 6, md: 3.5 }}
            gap={0}
            rowGap={1.5}
            separator={<Separator alignSelf="stretch" hideBelow="md" orientation="vertical" />}
            wrap="wrap"
          >
            {fields.map(({ label, value }) => (
              <HeaderField key={label} label={label}>
                {value}
              </HeaderField>
            ))}
          </HStack>
        </VStack>
        <VStack align="stretch" gap={1.5} minW={0}>
          <HStack align="start" columnGap={7} rowGap={1.5} wrap="wrap">
            <HeaderField label={t("species")}>
              {character.species_id ? <SpeciesName id={character.species_id} /> : "-"}
            </HeaderField>
            <HeaderField label={t("background")}>
              {character.background_id ? <BackgroundName id={character.background_id} /> : "-"}
            </HeaderField>
          </HStack>
          <CharacterClasses classes={computed.classes} />
        </VStack>
      </Stack>
      <IconButton
        Icon={RotateCcwIcon}
        alignSelf="start"
        aria-label={t("reset_character")}
        label={t("reset_character")}
        ms="auto"
        onClick={onReset}
        size="sm"
        variant="ghost"
      />
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Header Field
//------------------------------------------------------------------------------

function HeaderField({ children, label }: { children: ReactNode; label: string }) {
  return (
    <Box minW={0} py={0.5}>
      <Text color="fg.muted" fontSize="2xs" fontWeight="semibold" textTransform="uppercase">
        {label}
      </Text>
      <Text fontSize="sm" fontWeight="bold" lineHeight="short" overflowWrap="anywhere">
        {children}
      </Text>
    </Box>
  );
}

//------------------------------------------------------------------------------
// Origin References
//------------------------------------------------------------------------------

const { useResource: useBackground } = backgroundStore;
const { useResource: useSpecies } = speciesStore;

//------------------------------------------------------------------------------
// Background Name
//------------------------------------------------------------------------------

function BackgroundName({ id }: { id: string }) {
  const resource = useBackground(id);
  return <SheetResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Species Name
//------------------------------------------------------------------------------

function SpeciesName({ id }: { id: string }) {
  const resource = useSpecies(id);
  return <SheetResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  "age": { en: "Age", it: "Età" },
  "background": { en: "Background", it: "Background" },
  "height": { en: "Height", it: "Altezza" },
  "reset_character": { en: "Reset character", it: "Ripristina personaggio" },
  "species": { en: "Species", it: "Specie" },
  "weight": { en: "Weight", it: "Peso" },
  "years/*": { en: "<1> years", it: "<1> anni" },
  "years/1": { en: "1 year", it: "1 anno" },
};
