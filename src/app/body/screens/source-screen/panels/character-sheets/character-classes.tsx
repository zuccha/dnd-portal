import { Box, Span, Text } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheetClass } from "~/models/character-sheets/character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { characterSubclassStore } from "~/models/resources/character-subclasses/character-subclass-store";
import { resourceNameI18nContext, type Resource } from "~/models/resources/resource";
import { resourceDetailRoute } from "~/navigation/routes";
import RouterLink from "~/ui/router-link";

//------------------------------------------------------------------------------
// Character Classes Props
//------------------------------------------------------------------------------

type CharacterClassesProps = {
  classes: CharacterSheetClass[];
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
  return <ResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Subclass Name
//------------------------------------------------------------------------------

function SubclassName({ id }: { id: string }) {
  const resource = useCharacterSubclass(id);
  return <ResourceName resource={resource} />;
}

//------------------------------------------------------------------------------
// Resource Name
//------------------------------------------------------------------------------

function ResourceName({ resource }: { resource: Resource | undefined }) {
  const { lang, t } = useI18nLangContext(i18nContext);
  if (!resource) return <Span color="fg.muted">{t("missing_resource")}</Span>;
  return (
    <RouterLink
      color="inherit"
      display="inline"
      fontWeight="inherit"
      to={resourceDetailRoute(resource.kind, resource.id)}
    >
      {resource.display_name[lang] || resource.name[lang] || t("name.missing")}
    </RouterLink>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...resourceNameI18nContext,
  classes: { en: "Classes", it: "Classi" },
  missing_resource: { en: "Missing resource", it: "Risorsa mancante" },
};
