import { Box, Dialog, HStack, Icon, Input, Portal, Table, VStack } from "@chakra-ui/react";
import { LockKeyholeIcon, PlusIcon, XIcon } from "lucide-react";
import { Fragment, useState } from "react";
import FormulaInput from "~/app/body/resource-modules/benefits/formula-input";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import {
  customContributionSchema,
  type CharacterSheet,
  type CustomContribution,
} from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { evaluateConditions } from "~/models/character-sheets/contributions/conditions";
import type { Currency } from "~/models/character-sheets/contributions/currencies";
import {
  equipmentSlotSchema,
  type EquipmentSlot,
} from "~/models/character-sheets/contributions/equipment-slots";
import { collectContributions } from "~/models/character-sheets/sources/collect";
import { resolveStatistics } from "~/models/character-sheets/statistics/resolve";
import { langOptions } from "~/models/lang";
import Button from "~/ui/button";
import IconButton from "~/ui/icon-button";
import Select from "~/ui/select";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import CurrencyForm from "./currency-form";

//------------------------------------------------------------------------------
// Inventory Definition Editor Props
//------------------------------------------------------------------------------

type InventoryDefinitionEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  onClose: () => void;
  target: "currencies" | "equipment_slots";
};

//------------------------------------------------------------------------------
// Inventory Definition Editor
//------------------------------------------------------------------------------

export default function InventoryDefinitionEditor({
  catalogue,
  character,
  onChange,
  onClose,
  target,
}: InventoryDefinitionEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [editorLang, setEditorLang] = useState(lang);
  const formatWeight = useFormatGrams();
  const formatGold = new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }).format;
  const [custom, setCustom] = useState(character.custom);
  const [expanded, setExpanded] = useState<string>();
  const slots = target === "equipment_slots";
  const typeLabel = t(slots ? "slot" : "coin");
  const newLabel = t(slots ? "newSlot" : "new");
  const columns = slots
    ? (["origin", "operation", "slot"] as const)
    : (["origin", "operation", "coin", "value", "weight"] as const);
  const rows = custom.filter(
    (entry): entry is Extract<CustomContribution, { target: typeof target }> =>
      entry.target === target,
  );
  const collected = collectContributions({ ...character, custom }, catalogue);
  const { values } = resolveStatistics(
    collected.groups,
    character.levels.length,
    character.illumination,
  );
  const entries = evaluateConditions<(typeof collected)[typeof target][number]>(
    collected[target],
    values,
  );
  const valid =
    customContributionSchema.array().safeParse(rows).success &&
    !entries.some((e) => e.origin.kind === "custom" && e.status === "error");
  const sortable = useSortableList(rows, (id, to) => {
    const ordered = [...rows];
    const [moved] = ordered.splice(
      rows.findIndex((row) => row.id === id),
      1,
    );
    ordered.splice(to, 0, moved!);
    let i = 0;
    setCustom(custom.map((c) => (c.target === target ? ordered[i++]! : c)));
  });
  function define(
    row: { id: string; description: string; condition?: string },
    operation: "grant" | "alter",
    definition?: Currency | EquipmentSlot,
  ): CustomContribution {
    const freshId = operation === "grant" ? createUuid() : "";
    const value =
      definition ?? (slots ? { id: freshId, name: labels.newSlot } : newCurrency(freshId));
    return isCurrency(value)
      ? { ...row, operation, target: "currencies", value }
      : { ...row, operation, target: "equipment_slots", value };
  }
  function add() {
    const id = createUuid();
    setCustom([...custom, define({ description: "", id }, "grant")]);
    setExpanded(id);
  }
  function update(next: CustomContribution) {
    setCustom(custom.map((c) => (c.id === next.id ? next : c)));
  }
  function name(c: EquipmentSlot) {
    return c.name[editorLang] || Object.values(c.name).find(Boolean) || newLabel;
  }
  const definitions = new Map<string, Currency | EquipmentSlot>();
  const last = new Map<string, number>();
  entries.forEach((e, i) => {
    if (e.status !== "applied") return;
    const key = typeof e.value === "string" ? e.value : e.value.id;
    const previous = last.get(key);
    if (
      e.operation === "alter" &&
      (previous === undefined || entries[previous]?.operation === "revoke")
    )
      return;
    last.set(key, i);
  });
  return (
    <Dialog.Root
      open
      placement="center"
      scrollBehavior="inside"
      size="xl"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header alignItems="center">
              <Dialog.Title flex={1}>{t(slots ? "manageSlots" : "manage")}</Dialog.Title>
              <Select.Enum
                aria-label={t("language")}
                options={langOptions}
                size="xs"
                withinDialog
                w="8em"
                value={editorLang}
                onValueChange={setEditorLang}
              />
            </Dialog.Header>
            <Dialog.Body>
              <Table.Root size="sm" overflowWrap="anywhere">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeader w={9} px={0} />
                    {columns.map((key) => (
                      <Table.ColumnHeader key={key}>{t(key)}</Table.ColumnHeader>
                    ))}
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {entries.map((e, i) => {
                    const id = e.origin.kind === "custom" ? e.origin.id : undefined;
                    const index = rows.findIndex((row) => row.id === id);
                    const row = rows[index];
                    const drag = row ? sortable(row.id, index) : undefined;
                    const definitionId = typeof e.value === "string" ? e.value : e.value.id;
                    const definition =
                      typeof e.value === "string" ? definitions.get(e.value) : e.value;
                    const available = new Map(definitions);
                    const options = Array.from(available.values(), (c) => ({
                      label: name(c),
                      value: c.id,
                    }));
                    const operation =
                      e.operation === "grant" && available.has(definitionId)
                        ? "alter"
                        : e.operation;
                    if (e.status === "applied") {
                      if (e.operation === "revoke") definitions.delete(e.value);
                      else if (e.operation === "grant" || available.has(definitionId))
                        definitions.set(definitionId, e.value);
                    }
                    const currency = definition && isCurrency(definition) ? definition : undefined;
                    const abbreviation =
                      currency?.abbreviation[editorLang] ||
                      Object.values(currency?.abbreviation ?? {}).find(Boolean);
                    return (
                      <Fragment key={id ?? i}>
                        <Table.Row
                          {...drag?.itemProps}
                          borderTopWidth={drag?.dropPosition === "top" ? "medium" : undefined}
                          borderBottomWidth={drag?.dropPosition === "bottom" ? "medium" : undefined}
                          opacity={last.get(definitionId) === i ? 1 : 0.55}
                          cursor={row ? "pointer" : undefined}
                          _hover={row ? { bg: "bg.subtle" } : undefined}
                          onClick={
                            row ? () => setExpanded(expanded === id ? undefined : id) : undefined
                          }
                        >
                          <Table.Cell px={0} py={0} textAlign="center">
                            {drag ? (
                              <SortableListHandle
                                {...drag.dragHandleProps}
                                label={t("move")}
                                w={8}
                                h={8}
                              />
                            ) : (
                              <Icon as={LockKeyholeIcon} boxSize={4} color="fg.muted" />
                            )}
                          </Table.Cell>
                          <Table.Cell fontWeight="semibold">
                            {row ? row.description || t("custom") : t("base")}
                          </Table.Cell>
                          <Table.Cell>{t(operation)}</Table.Cell>
                          <Table.Cell>
                            <HStack>
                              {currency && (
                                <Box
                                  rounded="full"
                                  bg={currency.color}
                                  boxSize={3}
                                  flexShrink={0}
                                />
                              )}
                              {definition ? name(definition) : definitionId || "—"}
                              {abbreviation && ` (${abbreviation})`}
                            </HStack>
                          </Table.Cell>
                          {!slots && (
                            <>
                              <Table.Cell>
                                {e.operation !== "revoke" && currency
                                  ? `${formatGold(currency.value_gp)} ${t("gold")}`
                                  : "—"}
                              </Table.Cell>
                              <Table.Cell>
                                {e.operation !== "revoke" && currency
                                  ? formatWeight(currency.weight_g)
                                  : "—"}
                              </Table.Cell>
                            </>
                          )}
                        </Table.Row>
                        {row && expanded === id && (
                          <Table.Row>
                            <Table.Cell colSpan={columns.length + 1}>
                              <VStack align="stretch" gap={2}>
                                <HStack>
                                  <Input
                                    size="xs"
                                    placeholder={t("origin")}
                                    value={row.description}
                                    onChange={(ev) =>
                                      update({ ...row, description: ev.target.value })
                                    }
                                  />
                                  <IconButton
                                    Icon={XIcon}
                                    label={t("remove")}
                                    aria-label={t("remove")}
                                    size="xs"
                                    variant="ghost"
                                    onClick={() => setCustom(custom.filter((c) => c.id !== id))}
                                  />
                                </HStack>
                                <HStack>
                                  <Select.Enum
                                    size="xs"
                                    withinDialog
                                    aria-label={t("operation")}
                                    options={
                                      [
                                        { label: t("grant"), value: "grant" },
                                        { label: t("alter"), value: "alter" },
                                        { label: t("revoke"), value: "revoke" },
                                      ] as const
                                    }
                                    value={operation}
                                    onValueChange={(op) => {
                                      if (op === operation) return;
                                      const selected = available.get(definitionId);
                                      if (op === "revoke")
                                        update({
                                          ...row,
                                          operation: "revoke",
                                          value: selected?.id ?? "",
                                        });
                                      else
                                        update(
                                          define(row, op, op === "alter" ? selected : undefined),
                                        );
                                    }}
                                  />
                                  {operation !== "grant" && (
                                    <Select.Enum
                                      size="xs"
                                      withinDialog
                                      aria-label={typeLabel}
                                      placeholder={typeLabel}
                                      aria-invalid={!available.has(definitionId)}
                                      options={options}
                                      value={definitionId}
                                      onValueChange={(key) =>
                                        update(
                                          row.operation === "revoke"
                                            ? { ...row, value: key }
                                            : define(row, "alter", available.get(key)),
                                        )
                                      }
                                    />
                                  )}
                                </HStack>
                                {row.operation !== "revoke" &&
                                  definitionId &&
                                  row.target === "equipment_slots" && (
                                    <Input
                                      size="xs"
                                      bgColor="bg.info"
                                      placeholder={typeLabel}
                                      aria-label={typeLabel}
                                      aria-invalid={
                                        !equipmentSlotSchema.shape.name.safeParse(row.value.name)
                                          .success
                                      }
                                      value={row.value.name[editorLang] ?? ""}
                                      onChange={(e) =>
                                        update({
                                          ...row,
                                          value: {
                                            ...row.value,
                                            name: {
                                              ...row.value.name,
                                              [editorLang]: e.target.value,
                                            },
                                          },
                                        })
                                      }
                                    />
                                  )}
                                {row.operation !== "revoke" &&
                                  definitionId &&
                                  row.target === "currencies" && (
                                    <CurrencyForm
                                      editorLang={editorLang}
                                      currency={row.value}
                                      onChange={(value) => update({ ...row, value })}
                                    />
                                  )}
                                <FormulaInput
                                  size="xs"
                                  placeholder={t("condition")}
                                  aria-label={t("condition")}
                                  resultType="boolean"
                                  value={row.condition ?? ""}
                                  aria-invalid={e.status === "error"}
                                  onValueChange={(condition) =>
                                    update({ ...row, condition: condition.trim() || undefined })
                                  }
                                />
                              </VStack>
                            </Table.Cell>
                          </Table.Row>
                        )}
                      </Fragment>
                    );
                  })}
                </Table.Body>
              </Table.Root>
              <Button display="flex" ms="auto" mt={2} variant="outline" size="xs" onClick={add}>
                <PlusIcon />
                {t("add")}
              </Button>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!valid}
                onClick={() => {
                  onChange((sheet) => ({ ...sheet, custom }));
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
// Currency Definition
//------------------------------------------------------------------------------

function isCurrency(value: Currency | EquipmentSlot): value is Currency {
  return "abbreviation" in value;
}

//------------------------------------------------------------------------------
// New Currency
//------------------------------------------------------------------------------

function newCurrency(id: string): Currency {
  return {
    abbreviation: { en: "NC", it: "NM" },
    color: "#dda923",
    id,
    name: labels.new,
    value_gp: 1,
    weight_g: 10,
  };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  add: { en: "Contribution", it: "Contributo" },
  alter: { en: "Modify", it: "Modifica" },
  base: { en: "Base", it: "Base" },
  cancel: { en: "Cancel", it: "Annulla" },
  coin: { en: "Currency", it: "Moneta" },
  condition: { en: "Condition", it: "Condizione" },
  custom: { en: "Custom", it: "Personalizzato" },
  gold: { en: "GP", it: "MO" },
  grant: { en: "Add", it: "Aggiungi" },
  language: { en: "Language", it: "Lingua" },
  manage: { en: "Currencies", it: "Monete" },
  manageSlots: { en: "Equipment slots", it: "Aree di equipaggiamento" },
  move: { en: "Move contribution", it: "Sposta contributo" },
  new: { en: "New currency", it: "Nuova moneta" },
  newSlot: { en: "New slot", it: "Nuova area" },
  operation: { en: "Operation", it: "Operazione" },
  origin: { en: "Source", it: "Provenienza" },
  remove: { en: "Remove contribution", it: "Rimuovi contributo" },
  revoke: { en: "Revoke", it: "Revoca" },
  save: { en: "Save", it: "Salva" },
  value: { en: "Value", it: "Valore" },
  slot: { en: "Slot", it: "Area" },
  weight: { en: "Weight", it: "Peso" },
};
