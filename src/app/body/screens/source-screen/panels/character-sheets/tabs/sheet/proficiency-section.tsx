import { Box, Center, Text, useMediaQuery } from "@chakra-ui/react";
import { PencilIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Proficiency Section Props
//------------------------------------------------------------------------------

type ProficiencySectionProps = {
  children: ReactNode;
  onEdit: () => void;
  palette: Palette;
  title: string;
};

//------------------------------------------------------------------------------
// Proficiency Section
//------------------------------------------------------------------------------

export default function ProficiencySection({
  children,
  onEdit,
  palette,
  title,
}: ProficiencySectionProps) {
  const { ti } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const label = ti("edit", title);

  return (
    <Box as="section" className="group" bg="bg.panel" borderWidth="thin" textAlign="center">
      <Center position="relative" borderBottomWidth="thin">
        <Text
          as="h3"
          px={8}
          color={{ base: palette[800], _dark: palette[100] }}
          fontSize="xs"
          fontWeight="bold"
          py={2}
          textTransform="uppercase"
        >
          {title}
        </Text>
        <IconButton
          Icon={PencilIcon}
          label={label}
          aria-label={label}
          size="2xs"
          variant="ghost"
          cursor="pointer"
          position="absolute"
          insetEnd={1}
          opacity={hover ? 0 : 1}
          _groupHover={{ opacity: 1 }}
          _groupFocusWithin={{ opacity: 1 }}
          onClick={onEdit}
        />
      </Center>
      {children}
    </Box>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { edit: { en: "Edit: <1>", it: "Modifica: <1>" } };
