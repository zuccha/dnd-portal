import { Avatar, Box, Heading, HStack, Separator, Stack, Text, VStack } from "@chakra-ui/react";
import { RotateCcwIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import { useFormatGrams } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import CharacterClasses from "./character-classes";

//------------------------------------------------------------------------------
// Character Header Props
//------------------------------------------------------------------------------

type CharacterHeaderProps = {
  character: Pick<
    CharacterSheet,
    "age" | "classes" | "height_cm" | "image_url" | "name" | "weight_g"
  >;
  onReset: () => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Header
//------------------------------------------------------------------------------

export default function CharacterHeader({ character, onReset, palette }: CharacterHeaderProps) {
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
              <Box key={label} py={0.5}>
                <Text
                  color="fg.muted"
                  fontSize="2xs"
                  fontWeight="semibold"
                  textTransform="uppercase"
                >
                  {label}
                </Text>
                <Text fontSize="sm" fontWeight="bold" lineHeight="short">
                  {value}
                </Text>
              </Box>
            ))}
          </HStack>
        </VStack>
        <CharacterClasses classes={character.classes} />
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
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  "age": { en: "Age", it: "Età" },
  "height": { en: "Height", it: "Altezza" },
  "reset_character": { en: "Reset character", it: "Ripristina personaggio" },
  "weight": { en: "Weight", it: "Peso" },
  "years/*": { en: "<1> years", it: "<1> anni" },
  "years/1": { en: "1 year", it: "1 anno" },
};
