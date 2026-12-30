import { Text, VStack } from "@chakra-ui/react";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useI18nSystem } from "~/i18n/i18n-system";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { featCategories, useTranslateFeatCategory } from "~/models/types/feat-category";
import IconButton from "~/ui/icon-button";
import type { Palette } from "~/utils/palette";
import ChoiceDescription from "../../components/choice-description";
import ChoiceWarning from "../../components/choice-warning";
import SheetBenefits from "../../components/sheet-benefits";
import SheetResourceName from "../../components/sheet-resource-name";
import CapabilitiesTable from "./capabilities-table";
import FeatEditor from "./feat-editor";
import FeatMenu from "./feat-menu";

//------------------------------------------------------------------------------
// Character Capabilities Panel Props
//------------------------------------------------------------------------------

type CharacterCapabilitiesPanelProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  computed: ComputedCharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Character Capabilities Panel
//------------------------------------------------------------------------------

export default function CharacterCapabilitiesPanel({
  catalogue,
  character,
  computed,
  onChange,
  palette,
}: CharacterCapabilitiesPanelProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [editing, setEditing] = useState<"new" | ComputedCharacterSheet["feats"][number]>();
  const [system] = useI18nSystem();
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
  const groups = [...featCategories, null].map((category) => ({
    id: category ?? "other",
    label: !category ? t("other") : category === "origin" ? t("origin") : categoryName(category),
    rows: rows
      .filter(({ feat }) => (feat?.category ?? null) === category)
      .map(({ feat, grant, name }) => {
        const { origin, path } = grant;
        const description = localizeResourceText(feat?.description, { lang, system });
        return {
          actions: (
            <FeatMenu
              grant={grant}
              name={name}
              onChange={onChange}
              onEdit={() => setEditing(grant)}
            />
          ),
          warning: (
            <ChoiceWarning
              issues={computed.choice_issues.filter(
                (i) => i.path === path || i.path?.startsWith(`${path}/`),
              )}
              onClick={() => setEditing(grant)}
            />
          ),
          revoked: grant.revoked,
          details: grant.error ? (
            <Text p={3} color="fg.muted">
              {t(grant.error)}
            </Text>
          ) : (
            <VStack align="stretch" gap={0} divideY="thin">
              {description && <ChoiceDescription answers={grant.choices} text={description} />}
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
          ),
          id: path,
          level: grant.acquired_level,
          name,
          source:
            origin.kind === "species" ||
            origin.kind === "background" ||
            origin.kind === "feat" ||
            origin.kind === "feature" ? (
              <SheetResourceName resource={catalogue[origin.kind].get(origin.id)} />
            ) : origin.kind === "level" ? (
              <SheetResourceName resource={catalogue.character_class.get(origin.class_id)} />
            ) : (
              t(origin.kind)
            ),
        };
      }),
  }));
  return (
    <VStack align="stretch" gap={2}>
      {editing && (
        <FeatEditor
          catalogue={catalogue}
          character={character}
          grant={editing === "new" ? undefined : editing}
          onClose={() => setEditing(undefined)}
          onChange={onChange}
        />
      )}
      <CapabilitiesTable
        actions={
          <IconButton
            Icon={PlusIcon}
            size="2xs"
            variant="ghost"
            cursor="pointer"
            label={t("add")}
            aria-label={t("add")}
            onClick={() => setEditing("new")}
          />
        }
        title={t("feats")}
        empty={t("empty")}
        groups={groups}
        palette={palette}
      />
      <CapabilitiesTable
        title={t("features")}
        empty={t("emptyFeatures")}
        groups={[]}
        palette={palette}
      />
      <CapabilitiesTable
        title={t("options")}
        empty={t("emptyOptions")}
        groups={[]}
        palette={palette}
      />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add: { en: "Add feat", it: "Aggiungi talento" },
  base: { en: "Base", it: "Base" },
  custom: { en: "Custom", it: "Personalizzato" },
  cycle: { en: "Circular feat grant.", it: "Riferimento ciclico tra talenti." },
  default: { en: "Default", it: "Predefinito" },
  empty: { en: "No feats", it: "Nessun talento" },
  emptyFeatures: { en: "No features", it: "Nessun privilegio" },
  emptyOptions: { en: "No options", it: "Nessuna opzione" },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  feats: { en: "Feats", it: "Talenti" },
  features: { en: "Features", it: "Privilegi" },
  options: { en: "Options", it: "Opzioni" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  option: { en: "Option", it: "Opzione" },
  origin: { en: "Origin", it: "Origine" },
  other: { en: "Other", it: "Altro" },
};
