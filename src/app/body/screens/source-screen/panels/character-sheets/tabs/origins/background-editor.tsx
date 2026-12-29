import { Dialog, Portal, RadioGroup, SimpleGrid, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { defaultBackground } from "~/models/resources/backgrounds/background";
import {
  localizeBackground,
  useBackgroundLocalizationContext,
} from "~/models/resources/backgrounds/localized-background";
import Button from "~/ui/button";
import Field from "~/ui/field";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import SheetDescription from "../../components/sheet-description";
import { backgroundEquipment } from "./background-equipment";

//------------------------------------------------------------------------------
// Background Editor Props
//------------------------------------------------------------------------------

type BackgroundEditorProps = {
  catalogue: SheetCatalogue;
  onClose: () => void;
  onSave: (value: NonNullable<CharacterSheet["background"]>) => void;
  origin: CharacterSheet["background"];
};

//------------------------------------------------------------------------------
// Background Editor
//------------------------------------------------------------------------------

export default function BackgroundEditor({
  catalogue,
  onClose,
  onSave,
  origin,
}: BackgroundEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [draft, setDraft] = useState(origin);
  const background = draft && catalogue.background.get(draft.id);
  const context = useBackgroundLocalizationContext(background ?? defaultBackground);
  const tool = background?.tool_proficiency_id
    ? catalogue.tool.get(background.tool_proficiency_id)
    : undefined;
  function options(kind: "background" | "tool") {
    return resources
      .filter(
        (resource) =>
          resource.kind === kind &&
          !resource.is_abstract &&
          (kind === "background" || resource.parent_id === tool?.id),
      )
      .map((resource) => ({ label: resource.name[lang] || t("unnamed"), value: resource.id }))
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  }
  const variants = tool?.is_abstract ? options("tool") : [];
  const variant = variants.find((o) => o.value === draft?.tool_variant_id)?.value ?? null;
  const abilities = [...new Set(background?.ability_scores)];
  const points = abilities.reduce((sum, key) => sum + (draft?.ability_increases[key] ?? 0), 0);
  const required = Math.min(3, abilities.length * 2);
  const groups = background ? backgroundEquipment(background, variant) : [];
  const indices = groups.map((group, i) => {
    const index = draft?.equipment_indices[i];
    return group.length === 1 ? 0 : index != null && group[index] ? index : null;
  });
  const valid =
    background &&
    !background.is_abstract &&
    points === required &&
    (!tool?.is_abstract || variant !== null) &&
    groups.every((group, i) => !group.length || indices[i] != null);
  const searchProps = {
    emptyLabel: t("empty"),
    onFilter: (o: { label: string }, q: string) =>
      normalizeString(o.label).includes(normalizeString(q)),
    size: "sm",
    withinDialog: true,
  } as const;
  return (
    <Dialog.Root
      open
      placement="center"
      size="lg"
      scrollBehavior="inside"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{t("edit")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={4}>
                <Field label={t("background")}>
                  <Search
                    {...searchProps}
                    aria-label={t("background")}
                    options={options("background")}
                    placeholder={t("background")}
                    value={draft?.id}
                    onValueChange={(id) =>
                      setDraft(
                        !id
                          ? null
                          : id === origin?.id
                            ? origin
                            : {
                                ability_increases: {},
                                choices: {},
                                equipment_indices: [],
                                id,
                                tool_variant_id: null,
                              },
                      )
                    }
                  />
                </Field>
                {draft && background && (
                  <>
                    {abilities.length > 0 && (
                      <Field label={`${t("abilities")} (${points}/${required})`}>
                        <SimpleGrid w="full" columns={{ base: 1, sm: 3 }} gap={2}>
                          {abilities.map((key) => {
                            const label = context.translateCreatureAbility(key);
                            return (
                              <Field key={key} label={label}>
                                <Select.Enum
                                  withinDialog
                                  size="sm"
                                  aria-label={label}
                                  options={increments}
                                  value={String(draft.ability_increases[key] ?? 0)}
                                  onValueChange={(value) => {
                                    const ability_increases = { ...draft.ability_increases };
                                    if (value === "0") delete ability_increases[key];
                                    else ability_increases[key] = value === "1" ? 1 : 2;
                                    setDraft({ ...draft, ability_increases });
                                  }}
                                />
                              </Field>
                            );
                          })}
                        </SimpleGrid>
                      </Field>
                    )}
                    {tool?.is_abstract && (
                      <Field label={tool.name[lang] || t("tool")}>
                        <Search
                          {...searchProps}
                          aria-label={t("tool")}
                          options={variants}
                          placeholder={t("tool")}
                          value={variant ?? undefined}
                          onValueChange={(value) =>
                            setDraft({ ...draft, tool_variant_id: value || null })
                          }
                        />
                      </Field>
                    )}
                    {groups.map(
                      (group, i) =>
                        group.length > 0 && (
                          <Field
                            key={i}
                            label={
                              groups.length > 1 ? `${t("equipment")} ${i + 1}` : t("equipment")
                            }
                          >
                            <RadioGroup.Root
                              size="sm"
                              aria-label={t("equipment")}
                              value={indices[i] == null ? null : String(indices[i])}
                              onValueChange={({ value }) => {
                                if (value == null) return;
                                const equipment_indices = [...indices];
                                equipment_indices[i] = Number(value);
                                setDraft({ ...draft, equipment_indices });
                              }}
                            >
                              <VStack align="stretch" gap={2}>
                                {group.map((option, index) => (
                                  <RadioGroup.Item
                                    key={index}
                                    value={String(index)}
                                    cursor="pointer"
                                  >
                                    <RadioGroup.ItemHiddenInput />
                                    <RadioGroup.ItemIndicator />
                                    <SheetDescription
                                      unpadded
                                      text={
                                        localizeBackground(
                                          { ...background, starting_equipment: [[option]] },
                                          context,
                                        ).starting_equipment
                                      }
                                    />
                                  </RadioGroup.Item>
                                ))}
                              </VStack>
                            </RadioGroup.Root>
                          </Field>
                        ),
                    )}
                  </>
                )}
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!valid}
                onClick={() => {
                  if (!draft || !valid) return;
                  onSave({ ...draft, equipment_indices: indices, tool_variant_id: variant });
                  onClose();
                }}
              >
                {t("save")}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// Ability Increments
//------------------------------------------------------------------------------

const increments = [
  { label: "+0", value: "0" },
  { label: "+1", value: "1" },
  { label: "+2", value: "2" },
];

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  abilities: { en: "Ability score increases", it: "Incrementi delle caratteristiche" },
  background: { en: "Background", it: "Background" },
  cancel: { en: "Cancel", it: "Annulla" },
  edit: { en: "Edit background", it: "Modifica background" },
  empty: { en: "No results", it: "Nessun risultato" },
  equipment: { en: "Starting equipment", it: "Equipaggiamento iniziale" },
  save: { en: "Save", it: "Salva" },
  tool: { en: "Tool", it: "Strumento" },
  unnamed: { en: "<Unnamed>", it: "<Senza Nome>" },
};
