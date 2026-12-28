import { chakra, Text, VStack } from "@chakra-ui/react";
import { Fragment, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { ActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { featCategories, useTranslateFeatCategory } from "~/models/types/feat-category";
import type { Palette } from "~/utils/palette";
import SheetBenefits from "../../components/sheet-benefits";
import SheetDescription from "../../components/sheet-description";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import SheetResourceName from "../../components/sheet-resource-name";
import { useChoiceText } from "../../use-choice-text";

//------------------------------------------------------------------------------
// Character Capabilities Panel Props
//------------------------------------------------------------------------------

type CharacterCapabilitiesPanelProps = {
  catalogue: ActiveSourceCatalogue;
  feats: ComputedCharacterSheet["feats"];
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Capabilities Panel
//------------------------------------------------------------------------------

export default function CharacterCapabilitiesPanel({
  catalogue,
  feats,
  palette,
}: CharacterCapabilitiesPanelProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [system] = useI18nSystem();
  const interpolate = useChoiceText(lang);
  const categoryName = useTranslateFeatCategory(lang);
  const [expanded, setExpanded] = useState<string>();
  const rows = feats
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
    <SheetGroupedTable title={t("feats")} empty={t("empty")}>
      {groups.length > 0 &&
        groups.map(({ category, items }, index) => (
          <chakra.tbody key={category ?? "other"}>
            {index > 0 && (
              <chakra.tr aria-hidden="true">
                <chakra.td colSpan={3} h={0.5} />
              </chakra.tr>
            )}
            <chakra.tr
              bg="bg.panel"
              borderWidth="thin"
              color="fg.muted"
              fontSize="xs"
              textTransform="uppercase"
            >
              <chakra.th
                scope="col"
                w="full"
                px={3}
                py={2}
                textAlign="start"
                fontWeight="bold"
                color={{ base: palette[800], _dark: palette[100] }}
              >
                {!category
                  ? t("other")
                  : category === "origin"
                    ? t("origin")
                    : categoryName(category)}
              </chakra.th>
              <chakra.th scope="col" py={2} textAlign="start" fontWeight="normal">
                {t("source")}
              </chakra.th>
              <chakra.th scope="col" px={3} py={2} textAlign="end" fontWeight="normal">
                {t("level")}
              </chakra.th>
            </chakra.tr>
            {items.map(({ feat, grant, name }) => {
              const { origin, path } = grant;
              const open = expanded === path;
              const description =
                open &&
                interpolate(
                  localizeResourceText(feat?.description, { lang, system }),
                  grant.choices,
                );
              return (
                <Fragment key={path}>
                  <chakra.tr
                    bg="bg.panel"
                    borderWidth="thin"
                    cursor="pointer"
                    onClick={(event) => {
                      if (!(event.target as HTMLElement).closest("a"))
                        setExpanded(open ? undefined : path);
                    }}
                  >
                    <chakra.td px={3} py={2} fontWeight="semibold" overflowWrap="anywhere">
                      <chakra.button
                        type="button"
                        textAlign="start"
                        cursor="pointer"
                        aria-expanded={open}
                      >
                        {name}
                      </chakra.button>
                    </chakra.td>
                    <chakra.td whiteSpace="nowrap" py={2} color="fg.muted">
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
                    </chakra.td>
                    <chakra.td px={3} py={2} textAlign="end" color="fg.muted">
                      {grant.acquired_level ?? "—"}
                    </chakra.td>
                  </chakra.tr>
                  {open && (
                    <chakra.tr bg="bg.panel" borderWidth="thin">
                      <chakra.td colSpan={3}>
                        {grant.error ? (
                          <Text p={3} color="fg.muted">
                            {t(grant.error)}
                          </Text>
                        ) : (
                          <VStack align="stretch" gap={0} divideY="thin">
                            {description && <SheetDescription text={description} />}
                            <SheetBenefits
                              entries={feat?.benefits ?? []}
                              benefits={grant.benefits}
                              choices={grant.choices}
                            />
                            {!description && !feat?.benefits.length && <Text p={3}>—</Text>}
                          </VStack>
                        )}
                      </chakra.td>
                    </chakra.tr>
                  )}
                </Fragment>
              );
            })}
          </chakra.tbody>
        ))}
    </SheetGroupedTable>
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
  level: { en: "Level", it: "Livello" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  option: { en: "Option", it: "Opzione" },
  origin: { en: "Origin", it: "Origine" },
  other: { en: "Other", it: "Altro" },
  source: { en: "Source", it: "Provenienza" },
};
