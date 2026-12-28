import { Accordion, Box, HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { ActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { featCategories, useTranslateFeatCategory } from "~/models/types/feat-category";
import type { Palette } from "~/utils/palette";
import SheetBenefits from "../../components/sheet-benefits";
import SheetBox from "../../components/sheet-box";
import SheetDescription from "../../components/sheet-description";
import SheetResourceName from "../../components/sheet-resource-name";
import { useChoiceText } from "../../use-choice-text";

//------------------------------------------------------------------------------
// Character Capabilities Panel Props
//------------------------------------------------------------------------------

type CharacterCapabilitiesPanelProps = {
  catalogue: ActiveSourceCatalogue;
  computed: ComputedCharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Capabilities Panel
//------------------------------------------------------------------------------

export default function CharacterCapabilitiesPanel({
  catalogue,
  computed,
  onChange,
  palette,
}: CharacterCapabilitiesPanelProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [system] = useI18nSystem();
  const interpolate = useChoiceText(lang);
  const categoryName = useTranslateFeatCategory(lang);
  const rows = computed.feats
    .map((grant) => {
      const feat = catalogue.feat.get(grant.id);
      const name =
        localizeResourceText(feat?.display_name, { lang, system }) ||
        localizeResourceText(feat?.name, { lang, system }) ||
        t("missing");
      return { feat, grant, name };
    })
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  const groups = [...featCategories, null]
    .map((category) => ({
      category,
      items: rows.filter(({ feat }) => (feat?.category ?? null) === category),
    }))
    .filter((group) => group.items.length);

  return (
    <VStack align="stretch" gap={2}>
      {!groups.length && (
        <SheetBox title={t("feats")}>
          <Text p={3} color="fg.muted" fontSize="sm">
            {t("empty")}
          </Text>
        </SheetBox>
      )}
      {groups.map(({ category, items }) => (
        <SheetBox
          key={category ?? "other"}
          title={`${t("feats")}: ${!category ? t("other") : category === "origin" ? t("origin") : categoryName(category)}`}
        >
          <Accordion.Root collapsible lazyMount size="sm" unmountOnExit variant="plain">
            {items.map(({ feat, grant, name }) => {
              const { origin, path } = grant;
              const description = interpolate(
                localizeResourceText(feat?.description, { lang, system }),
                grant.choices,
              );
              return (
                <Accordion.Item
                  key={path}
                  value={path}
                  borderTopWidth="thin"
                  _first={{ borderTopWidth: 0 }}
                >
                  <HStack px={3} gap={3} fontSize="sm">
                    <Accordion.ItemTrigger
                      flex={1}
                      minW={0}
                      py={2}
                      cursor="pointer"
                      fontWeight="bold"
                      color={{ base: palette[800], _dark: palette[100] }}
                    >
                      <Accordion.ItemIndicator />
                      <Box as="span" overflowWrap="anywhere">
                        {name}
                      </Box>
                    </Accordion.ItemTrigger>
                    <Box fontSize="xs" color="fg.muted" maxW="40%" overflowWrap="anywhere">
                      {origin.kind === "species" ||
                      origin.kind === "background" ||
                      origin.kind === "feat" ||
                      origin.kind === "feature" ? (
                        <SheetResourceName resource={catalogue[origin.kind].get(origin.id)} />
                      ) : origin.kind === "level" ? (
                        <SheetResourceName
                          resource={catalogue.character_class.get(origin.class_id)}
                        />
                      ) : (
                        t(origin.kind)
                      )}
                    </Box>
                    <Text fontSize="xs" color="fg.muted">
                      {t("level")} {grant.acquired_level ?? "—"}
                    </Text>
                  </HStack>
                  <Accordion.ItemContent>
                    <Accordion.ItemBody p={0}>
                      {grant.error ? (
                        <Text p={3} color="fg.muted">
                          {t(grant.error)}
                        </Text>
                      ) : (
                        <VStack
                          align="stretch"
                          borderTopWidth="thin"
                          borderTopStyle="solid"
                          borderTopColor="border"
                          gap={0}
                          divideY="thin"
                        >
                          {description && <SheetDescription text={description} />}
                          <SheetBenefits
                            entries={feat?.benefits ?? []}
                            benefits={grant.benefits}
                            choices={grant.choices}
                            activatableBenefits={computed.activatable_benefits}
                            grantPath={path}
                            onChange={onChange}
                            palette={palette}
                          />
                          {!description && !feat?.benefits.length && <Text p={3}>—</Text>}
                        </VStack>
                      )}
                    </Accordion.ItemBody>
                  </Accordion.ItemContent>
                </Accordion.Item>
              );
            })}
          </Accordion.Root>
        </SheetBox>
      ))}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  base: { en: "Base", it: "Base" },
  custom: { en: "Custom", it: "Personalizzato" },
  cycle: { en: "Circular feat grant.", it: "Riferimento ciclico tra talenti." },
  default: { en: "Default", it: "Predefinito" },
  empty: { en: "No feats acquired.", it: "Nessun talento acquisito." },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  feats: { en: "Feats", it: "Talenti" },
  level: { en: "Lvl.", it: "Liv." },
  missing: { en: "Unavailable", it: "Non disponibile" },
  option: { en: "Option", it: "Opzione" },
  origin: { en: "Origin", it: "Origine" },
  other: { en: "Other", it: "Altro" },
};
