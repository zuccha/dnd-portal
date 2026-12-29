import { HStack, Span, VStack } from "@chakra-ui/react";
import { useLocation } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { characterSheetRoute, Route } from "~/navigation/routes";
import SectionHeading from "~/ui/section-heading";
import {
  previewCharacters,
  previewKeySchema,
  useSelectedPreview,
} from "../panels/character-sheets/preview-character";
import SectionButton from "./section-button";

//------------------------------------------------------------------------------
// Sidebar Character Sheets Props
//------------------------------------------------------------------------------

type SidebarCharacterSheetsProps = { onNavigate: (route: string) => void };

//------------------------------------------------------------------------------
// Sidebar Character Sheets
//------------------------------------------------------------------------------

export default function SidebarCharacterSheets({ onNavigate }: SidebarCharacterSheetsProps) {
  const { lang, t } = useI18nLangContext(labels);
  const route = useLocation().pathname;
  const [selected] = useSelectedPreview();
  const keys = [...previewKeySchema.options].sort((a, b) =>
    previewCharacters[a].name.localeCompare(previewCharacters[b].name, lang),
  );
  return (
    <VStack align="stretch" gap={0} px={2} w="full">
      <HStack h={9} px={3.5}>
        <SectionHeading color="fg.muted">{t("presets")}</SectionHeading>
      </HStack>
      {keys.map((key) => {
        const { name, levels } = previewCharacters[key];
        const path = characterSheetRoute(key);
        return (
          <SectionButton
            key={key}
            active={route === path || (route === Route.CharacterSheets && selected === key)}
            onClick={() => onNavigate(path)}
            label={
              <>
                <Span truncate>{name}</Span>
                <Span color="fg.muted" fontSize="xs" ms="auto" ps={2}>
                  {levels.length}
                </Span>
              </>
            }
          />
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { presets: { en: "Presets", it: "Preset" } };
