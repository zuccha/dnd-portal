import { Avatar, Button, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { backgroundStore } from "~/models/resources/backgrounds/background-store";
import { speciesStore } from "~/models/resources/species/species-store";
import type { Palette } from "~/utils/palette";
import CharacterClasses from "./character-classes";
import SheetResourceName from "./components/sheet-resource-name";

//------------------------------------------------------------------------------
// Character Header Props
//------------------------------------------------------------------------------

type CharacterHeaderProps = {
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Header
//------------------------------------------------------------------------------

export default function CharacterHeader({ character, computed, palette }: CharacterHeaderProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { image_url, name } = character;
  const background_id = character.background?.id;
  const species_id = character.species?.id;
  const hasIdentityDetails = species_id || background_id;

  return (
    <HStack as="header" bg="bg.panel" borderWidth="thin" gap={4} px={4} py={3} rounded="md">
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
      <VStack align="start" flex={1} gap={1}>
        <Heading
          as="h1"
          fontFamily="body"
          fontSize={{ base: "2xl", md: "3xl" }}
          fontWeight="semibold"
          overflowWrap="anywhere"
        >
          {name}
        </Heading>
        {hasIdentityDetails && (
          <Text fontSize="sm" overflowWrap="anywhere">
            {species_id && <SpeciesName id={species_id} />}
            {species_id && background_id && " • "}
            {background_id && <BackgroundName id={background_id} />}
          </Text>
        )}
        <CharacterClasses classes={computed.classes} />
      </VStack>
      <VStack
        align="stretch"
        aspectRatio={1}
        borderColor="border"
        borderWidth="thin"
        gap={0}
        ms="auto"
        overflow="hidden"
        rounded="sm"
        w={20}
      >
        <VStack align="center" flex={1} gap={0} justify="center" minH={0} px={2} py={1}>
          <Text color="fg.muted" fontSize="2xs" fontWeight="semibold" textTransform="uppercase">
            {t("level")}
          </Text>
          <Text
            color={{ base: palette[800], _dark: palette[100] }}
            fontSize="3xl"
            fontWeight="bold"
          >
            {computed.level}
          </Text>
        </VStack>
        <Button
          borderRadius={0}
          borderColor="border"
          borderWidth={0}
          borderTopWidth="thin"
          fontSize="xs"
          fontWeight="bold"
          h={6}
          flexShrink={0}
          variant="ghost"
        >
          {t("level_up")}
        </Button>
      </VStack>
    </HStack>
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
  return <SheetResourceName bold resource={resource} />;
}

//------------------------------------------------------------------------------
// Species Name
//------------------------------------------------------------------------------

function SpeciesName({ id }: { id: string }) {
  const resource = useSpecies(id);
  return <SheetResourceName bold resource={resource} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  level: { en: "Level", it: "Livello" },
  level_up: { en: "Level Up", it: "Level Up" },
};
