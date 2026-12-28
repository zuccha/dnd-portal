import { Box, Button, Input as NumberInput, HStack, Text, VStack, Span } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit, BenefitData } from "~/models/character-sheets/benefit";
import { validChoice } from "~/models/character-sheets/choices/references";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isValidFormula } from "~/models/character-sheets/validate-benefits";
import IconButton from "~/ui/icon-button";
import Input from "~/ui/input";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";
import Select from "~/ui/select";
import SortableListDropIndicator from "~/ui/sortable-list-drop-indicator";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import { useResourceEditorLang } from "../resource-editor-language-context";
import BenefitUsageEditor from "./benefit-usage-editor";
import ChoiceEditor from "./choice-editor";
import ContributionList from "./contribution-list";

//------------------------------------------------------------------------------
// Benefits Editor Props
//------------------------------------------------------------------------------

type BenefitsEditorProps = {
  error?: string;
  onChange: (benefits: BenefitData) => void;
  value: BenefitData;
};

//------------------------------------------------------------------------------
// Benefits Editor
//------------------------------------------------------------------------------

export default function BenefitsEditor(props: BenefitsEditorProps) {
  return (
    <VStack align="stretch" gap={3}>
      <EntryList {...props} type="choice" />
      <EntryList {...props} type="benefit" />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Editor Entry
//------------------------------------------------------------------------------

type BenefitEntry = { type: "choice"; value: Choice } | { type: "benefit"; value: Benefit };

//------------------------------------------------------------------------------
// Entry List
//------------------------------------------------------------------------------

function EntryList({
  error,
  onChange: save,
  value: data,
  type,
}: BenefitsEditorProps & { type: BenefitEntry["type"] }) {
  const choices = data.choices;
  const value: BenefitEntry[] =
    type === "choice"
      ? choices.map((value) => ({ type, value }))
      : data.benefits.map((value) => ({ type, value }));
  function onChange(items: BenefitEntry[]) {
    save(
      type === "choice"
        ? { ...data, choices: items.flatMap((e) => (e.type === "choice" ? [e.value] : [])) }
        : { ...data, benefits: items.flatMap((e) => (e.type === "benefit" ? [e.value] : [])) },
    );
  }

  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const [active, setActive] = useState<string>();

  const getSortableItemProps = useSortableList(
    value.map((e) => e.value),
    (id, toIndex) => {
      const fromIndex = value.findIndex((item) => item.value.id === id);
      const benefit = value[fromIndex];
      if (!benefit || fromIndex === toIndex) return;
      const next = [...value];
      next.splice(fromIndex, 1);
      next.splice(toIndex, 0, benefit);
      onChange(next);
    },
  );

  function add(type: BenefitEntry["type"]) {
    const id = createUuid();
    const common = { description: {}, id, name: {} };
    const entry: BenefitEntry =
      type === "choice"
        ? {
            type,
            value: { ...common, count: 1, fields: [], key: "", options: [], type: "explicit" },
          }
        : { type, value: { ...common, contributions: [] } };
    onChange([...value, entry]);
    setActive(id);
  }
  function replace(index: number, next: BenefitEntry) {
    onChange(value.map((entry, i) => (index === i ? next : entry)));
  }
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="sm" fontWeight="medium">
          {t(type === "choice" ? "choices" : "benefits")}
        </Text>
        <HStack gap={1} h={0}>
          <Button size="2xs" variant="ghost" onClick={() => add(type)}>
            <PlusIcon />
            {t(type)}
          </Button>
        </HStack>
      </HStack>
      {value.map((entry, index) => {
        const { id, name, description, condition } = entry.value;
        const benefit = entry.type === "benefit" ? entry.value : undefined;
        const { activation, uses } = benefit ?? {};
        const requirement =
          entry.type === "choice" ? entry.value.requires_option : entry.value.group;
        const parents = (entry.type === "choice" ? choices.slice(0, index) : choices).filter(
          (c) => c.type === "explicit",
        );
        const parent = parents.find((c) => c.id === requirement?.choice_id);
        const contributions = benefit?.contributions ?? [];
        function update(patch: Partial<Benefit>) {
          if (entry.type === "benefit")
            replace(index, { ...entry, value: { ...entry.value, ...patch } });
          else if ("group" in patch)
            replace(index, { ...entry, value: { ...entry.value, requires_option: patch.group } });
        }
        const label = (o: Pick<Choice, "name" | "key">) =>
          o.name[lang] || Object.values(o.name).find(Boolean) || o.key;
        const invalid =
          entry.type === "choice"
            ? !validChoice(entry.value, choices.slice(0, index))
            : !!requirement && !parent?.options.some((o) => o.id === requirement.option_id);
        const { dragHandleProps, dropPosition, itemProps } = getSortableItemProps(id, index);
        const open = id === active;
        const title = name[lang] || Object.values(name).find(Boolean) || t("name");
        return (
          <Box
            key={id}
            borderColor={invalid ? "border.error" : undefined}
            borderWidth="thin"
            rounded="sm"
            position="relative"
            {...itemProps}
          >
            {dropPosition && <SortableListDropIndicator gap={1} position={dropPosition} />}
            <HStack gap={0} bg="bg.muted" pe={1} roundedTop="sm">
              {value.length > 1 && (
                <SortableListHandle label={`${t("drag")}: ${title}`} {...dragHandleProps} />
              )}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                flex={1}
                minW={0}
                justifyContent="start"
                aria-expanded={open}
                onClick={() => setActive(open ? undefined : id)}
              >
                {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
                <Span truncate>{title}</Span>
                <Span ms="auto" color="fg.muted" fontWeight="normal">
                  {entry.type === "choice"
                    ? `#${entry.value.key}`
                    : requirement && parent
                      ? `${label(parent)}: ${parent.options.find((o) => o.id === requirement.option_id)?.name[lang] ?? "—"}`
                      : contributions.length
                        ? `${t("effects")}: ${contributions.length}`
                        : activation || uses
                          ? t("usable")
                          : t("text_only")}
                </Span>
              </Button>
              <IconButton
                Icon={XIcon}
                label={`${t("remove")}: ${title}`}
                size="xs"
                variant="ghost"
                onClick={() => onChange(value.filter((item) => item.value.id !== id))}
              />
            </HStack>
            {open && (
              <VStack align="stretch" p={2} gap={1.5}>
                {entry.type === "benefit" && (
                  <Input
                    aria-label={t("name")}
                    bgColor="bg.info"
                    placeholder={t("name")}
                    size="xs"
                    aria-invalid={!!error && !Object.values(name).some((text) => text?.trim())}
                    value={name[lang] ?? ""}
                    onValueChange={(text) => update({ name: { ...name, [lang]: text } })}
                  />
                )}
                {(entry.type === "benefit" || entry.value.type !== "explicit") && (
                  <HStack gap={1}>
                    <Select.Enum
                      size="xs"
                      minW={0}
                      aria-label={t("choice")}
                      aria-invalid={!!requirement && !parent}
                      value={requirement?.choice_id ?? "none"}
                      options={[
                        { label: t("independent"), value: "none" },
                        ...parents.map((c) => ({ label: label(c), value: c.id })),
                      ]}
                      onValueChange={(id) =>
                        update({
                          group: id === "none" ? undefined : { choice_id: id, option_id: "" },
                        })
                      }
                    />
                    {requirement && (
                      <Select.Enum
                        size="xs"
                        minW={0}
                        placeholder={t("option")}
                        aria-invalid={invalid}
                        aria-label={t("option")}
                        value={requirement.option_id}
                        options={
                          parent?.options.map((o) => ({ label: label(o), value: o.id })) ?? []
                        }
                        onValueChange={(option_id) =>
                          update({ group: { ...requirement, option_id } })
                        }
                      />
                    )}
                    {entry.type === "benefit" && (
                      <NumberInput
                        type="number"
                        size="xs"
                        flexShrink={0}
                        w={32}
                        min={1}
                        placeholder={t("level")}
                        aria-label={t("level")}
                        value={entry.value.minimum_level ?? ""}
                        aria-invalid={
                          entry.value.minimum_level !== undefined &&
                          (!Number.isInteger(entry.value.minimum_level) ||
                            entry.value.minimum_level < 1)
                        }
                        onChange={(e) =>
                          update({
                            minimum_level:
                              e.target.value === "" ? undefined : Number(e.target.value),
                          })
                        }
                      />
                    )}
                  </HStack>
                )}
                {entry.type === "choice" ? (
                  <ChoiceEditor
                    choices={choices}
                    value={entry.value}
                    onChange={(next) => replace(index, { ...entry, value: next })}
                  />
                ) : (
                  <>
                    <RichTextTextareaField
                      bgColor="bg.info"
                      label=""
                      placeholder={t("placeholder")}
                      rows={4}
                      size="xs"
                      value={description[lang] ?? ""}
                      onValueChange={(text) =>
                        update({ description: { ...description, [lang]: text } })
                      }
                    />

                    <BenefitUsageEditor
                      choices={choices}
                      activation={activation}
                      uses={uses}
                      onChange={(patch) => update(patch)}
                    />
                    <Input
                      aria-label={t("condition")}
                      aria-invalid={!isValidFormula(condition, "boolean", choices)}
                      placeholder={t("condition")}
                      size="xs"
                      value={condition ?? ""}
                      onValueChange={(text) => update({ condition: text || undefined })}
                    />
                  </>
                )}
                {benefit && (
                  <>
                    <HStack justify="space-between" minH={6}>
                      <Text fontSize="xs" fontWeight="semibold" lineHeight="short">
                        {t("variants")}
                      </Text>
                      <IconButton
                        Icon={PlusIcon}
                        label={t("variants")}
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          update({
                            description_variants: [
                              ...(benefit.description_variants ?? []),
                              { condition: "", description: {} },
                            ],
                          })
                        }
                      />
                    </HStack>
                    <VStack align="stretch" gap={1.5} mt={-1.5}>
                      {!benefit.description_variants?.length && (
                        <Text color="fg.muted" fontSize="xs">
                          {t("empty_variants")}
                        </Text>
                      )}
                      {benefit.description_variants?.map((variant, i, variants) => {
                        const edit = (patch: Partial<typeof variant>) =>
                          update({
                            description_variants: variants.map((v, j) =>
                              i === j ? { ...v, ...patch } : v,
                            ),
                          });
                        return (
                          <VStack key={i} align="stretch">
                            <HStack>
                              <Input
                                size="xs"
                                placeholder={t("required")}
                                aria-invalid={
                                  !variant.condition ||
                                  !isValidFormula(variant.condition, "boolean", choices)
                                }
                                value={variant.condition}
                                onValueChange={(condition) => edit({ condition })}
                              />
                              <IconButton
                                Icon={XIcon}
                                label={t("remove")}
                                size="xs"
                                variant="ghost"
                                onClick={() =>
                                  update({
                                    description_variants: variants.filter((_, j) => j !== i),
                                  })
                                }
                              />
                            </HStack>
                            <RichTextTextareaField
                              bgColor="bg.info"
                              label=""
                              placeholder={t("placeholder")}
                              rows={3}
                              size="xs"
                              value={variant.description[lang] ?? ""}
                              onValueChange={(text) =>
                                edit({ description: { ...variant.description, [lang]: text } })
                              }
                            />
                          </VStack>
                        );
                      })}
                    </VStack>
                    <HStack justify="space-between" minH={6}>
                      <Text fontSize="xs" fontWeight="semibold" lineHeight="short">
                        {t("effects")}
                      </Text>
                      <IconButton
                        Icon={PlusIcon}
                        label={t("add_effect")}
                        size="xs"
                        variant="ghost"
                        onClick={() =>
                          update({
                            contributions: [
                              ...contributions,
                              { formula: "0", operation: "add", target: "armor_class" },
                            ],
                          })
                        }
                      />
                    </HStack>
                    <ContributionList
                      choices={choices}
                      value={contributions}
                      onChange={(contributions) => update({ contributions })}
                    />
                  </>
                )}
              </VStack>
            )}
          </Box>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  benefit: { en: "Benefit", it: "Beneficio" },
  choice: { en: "Choice", it: "Scelta" },
  independent: { en: "No choice", it: "Nessuna scelta" },
  level: { en: "Minimum level", it: "Livello minimo" },
  option: { en: "Option", it: "Opzione" },
  add_effect: { en: "Add contribution", it: "Aggiungi contributo" },
  benefits: { en: "Benefits", it: "Benefici" },
  choices: { en: "Choices", it: "Scelte" },
  variants: { en: "Description variants", it: "Varianti della descrizione" },
  empty_variants: {
    en: "No description variants defined.",
    it: "Nessuna variante della descrizione definita.",
  },
  required: { en: "Condition", it: "Condizione" },
  condition: { en: "Benefit condition (optional)", it: "Condizione del beneficio (facoltativa)" },
  description: { en: "Description", it: "Descrizione" },
  drag: { en: "Reorder entry", it: "Riordina voce" },
  effects: { en: "Contributions", it: "Contributi" },
  name: { en: "Benefit name", it: "Nome del beneficio" },
  placeholder: {
    en: "Describe the benefit and when it applies",
    it: "Descrivi il beneficio e quando si applica",
  },
  remove: { en: "Remove entry", it: "Rimuovi voce" },
  usable: { en: "Usable", it: "Utilizzabile" },
  text_only: { en: "Text only", it: "Solo testo" },
};
