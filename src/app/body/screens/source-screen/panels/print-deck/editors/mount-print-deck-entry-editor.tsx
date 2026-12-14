import { SimpleGrid } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { LocalizedMount } from "~/models/resources/mounts/localized-mount";
import Field from "~/ui/field";
import Input from "~/ui/input";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Mount Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function MountPrintDeckEntryEditor({
  localizedResource,
  onLocalizedResourceUpdate,
}: PrintDeckEntryEditorProps<LocalizedMount>) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <ResourcePrintDeckEntryEditor
      localizedResource={localizedResource}
      onLocalizedResourceUpdate={onLocalizedResourceUpdate}
    >
      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
        <Field label={t("cost")}>
          <Input
            onValueChange={(value) =>
              onLocalizedResourceUpdate("cost", { ...localizedResource.cost, value })
            }
            placeholder={t("cost.placeholder")}
            value={localizedResource.cost.value}
          />
        </Field>
        <Field label={t("cargo")}>
          <Input
            onValueChange={(value) =>
              onLocalizedResourceUpdate("cargo", { ...localizedResource.cargo, value })
            }
            placeholder={t("cargo.placeholder")}
            value={localizedResource.cargo.value}
          />
        </Field>
        <Field label={t("creature")}>
          <Input
            onValueChange={(value) =>
              onLocalizedResourceUpdate("creature", { ...localizedResource.creature, value })
            }
            placeholder={t("creature.placeholder")}
            value={localizedResource.creature.value}
          />
        </Field>
      </SimpleGrid>
    </ResourcePrintDeckEntryEditor>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "cargo": { en: "Cargo Capacity", it: "Capacità di Carico" },
  "cargo.placeholder": { en: "E.g. 480 lb", it: "Es. 240 kg" },
  "cost": { en: "Cost", it: "Costo" },
  "cost.placeholder": { en: "E.g. 75 gp", it: "Es. 75 mo" },
  "creature": { en: "Creature", it: "Creatura" },
  "creature.placeholder": { en: "E.g. Riding Horse", it: "Es. Cavallo da Sella" },
};
