import { Box, Button, Input as NumberInput, HStack, Text, VStack, Span } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Benefit, BenefitEntry } from "~/models/character-sheets/benefit";
import { listChoices } from "~/models/character-sheets/benefits/list";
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
  onChange: (benefits: BenefitEntry[]) => void;
  value: BenefitEntry[];
};

//------------------------------------------------------------------------------
// Benefits Editor
//------------------------------------------------------------------------------

export default function BenefitsEditor({ error, onChange, value }: BenefitsEditorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const [active, setActive] = useState<string>();

  const choices = listChoices(value);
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
            contributions: [],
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
          {t("benefits")}
        </Text>
        <HStack gap={1} h={0}>
          <Button size="2xs" variant="ghost" onClick={() => add("choice")}>
            <PlusIcon />
            {t("choice")}
          </Button>
          <Button size="2xs" variant="ghost" onClick={() => add("benefit")}>
            <PlusIcon />
            {t("benefit")}
          </Button>
        </HStack>
      </HStack>
      {value.map((entry, index) => {
        const { id, name, description, condition } = entry.value;
        const benefit = entry.type === "benefit" ? entry.value : undefined;
        const { activation, uses } = benefit ?? {};
        const requirement = entry.value.requires_option;
        const parents = (
          entry.type === "choice" ? listChoices(value.slice(0, index)) : choices
        ).filter((c) => c.type === "explicit");
        const parent = parents.find((c) => c.id === requirement?.choice_id);
        const contributions =
          entry.type === "choice" ? entry.contributions : entry.value.contributions;
        function update(patch: Partial<Benefit>) {
          if (entry.type === "benefit")
            replace(index, { ...entry, value: { ...entry.value, ...patch } });
          else if ("requires_option" in patch)
            replace(index, {
              ...entry,
              value: { ...entry.value, requires_option: patch.requires_option },
            });
          else if (patch.contributions)
            replace(index, { ...entry, contributions: patch.contributions });
        }
        const label = (o: Pick<Choice, "name" | "key">) =>
          o.name[lang] || Object.values(o.name).find(Boolean) || o.key;
        const invalid =
          entry.type === "choice"
            ? !validChoice(entry.value, listChoices(value.slice(0, index)))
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
                {(entry.type === "benefit" ||
                  (entry.value.type !== "explicit" && (parents.length > 0 || requirement))) && (
                  <HStack gap={1}>
                    {(parents.length > 0 || requirement) && (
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
                            requires_option:
                              id === "none" ? undefined : { choice_id: id, option_id: "" },
                          })
                        }
                      />
                    )}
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
                          update({ requires_option: { ...requirement, option_id } })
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
                    <Input
                      aria-label={t("name")}
                      bgColor="bg.info"
                      placeholder={t("name")}
                      size="xs"
                      aria-invalid={!!error && !Object.values(name).some((text) => text?.trim())}
                      value={name[lang] ?? ""}
                      onValueChange={(text) => update({ name: { ...name, [lang]: text } })}
                    />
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
  benefits: { en: "Choices and benefits", it: "Scelte e benefici" },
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
