import { Box, Span, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterClass } from "~/models/character-sheets/computed-character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { characterSubclassStore } from "~/models/resources/character-subclasses/character-subclass-store";
import SheetResourceName from "./sheet-resource-name";

//------------------------------------------------------------------------------
// Character Classes Props
//------------------------------------------------------------------------------

type CharacterClassesProps = {
  classes: ComputedCharacterClass[];
};

//------------------------------------------------------------------------------
// Character Classes
//------------------------------------------------------------------------------

export default function CharacterClasses({ classes }: CharacterClassesProps) {
  const { t } = useI18nLangContext(i18nContext);
  return (
    <Box minW={0} py={0.5}>
      <Text color="fg.muted" fontSize="2xs" fontWeight="semibold" textTransform="uppercase">
        {t("classes")}
      </Text>
      {!classes.length && <Text fontSize="sm">-</Text>}
      {classes.map(({ class_id, level, subclass_id }) => (
        <Text
          key={class_id}
          fontSize="sm"
          fontWeight="bold"
          lineHeight="short"
          overflowWrap="anywhere"
        >
          <ClassName id={class_id} /> {level}
          {subclass_id && (
            <Span color="fg.muted" fontWeight="normal">
              {" · "}
              <SubclassName id={subclass_id} />
            </Span>
          )}
        </Text>
      ))}
    </Box>
  );
}

//------------------------------------------------------------------------------
// Class References
//------------------------------------------------------------------------------

const { useResource: useCharacterClass } = characterClassStore;
const { useResource: useCharacterSubclass } = characterSubclassStore;

//------------------------------------------------------------------------------
// Class Name
//------------------------------------------------------------------------------

function ClassName({ id }: { id: string }) {
  const resource = useCharacterClass(id);
  return <SheetResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Subclass Name
//------------------------------------------------------------------------------

function SubclassName({ id }: { id: string }) {
  const resource = useCharacterSubclass(id);
  return <SheetResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  classes: { en: "Classes", it: "Classi" },
};
