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
// Currency Editor Props
//------------------------------------------------------------------------------

type CurrencyEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  onClose: () => void;
};

//------------------------------------------------------------------------------
// Currency Editor
//------------------------------------------------------------------------------

export default function CurrencyEditor({
  catalogue,
  character,
  onChange,
  onClose,
}: CurrencyEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [editorLang, setEditorLang] = useState(lang);
  const formatWeight = useFormatGrams();
  const formatGold = new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }).format;
  const [custom, setCustom] = useState(character.custom);
  const [expanded, setExpanded] = useState<string>();
  const rows = custom.filter((entry) => entry.target === "currencies");
  const { currencies, groups } = collectContributions({ ...character, custom }, catalogue);
  const { values } = resolveStatistics(groups, character.levels.length, character.illumination);
  const entries = evaluateConditions(currencies, values);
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
    setCustom(custom.map((c) => (c.target === "currencies" ? ordered[i++]! : c)));
  });
  function add() {
    const id = createUuid();
    setCustom([
      ...custom,
      { description: "", id, operation: "grant", target: "currencies", value: newCurrency() },
    ]);
    setExpanded(id);
  }
  function update(next: CustomContribution) {
    setCustom(custom.map((c) => (c.id === next.id ? next : c)));
  }
  function name(c: Currency) {
    return c.name[editorLang] || Object.values(c.name).find(Boolean) || t("new");
  }
  const definitions = new Map<string, Currency>();
  const last = new Map<string, number>();
  entries.forEach((e, i) => {
    if (e.status === "applied") last.set(typeof e.value === "string" ? e.value : e.value.id, i);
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
              <Dialog.Title flex={1}>{t("manage")}</Dialog.Title>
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
                    {(["origin", "operation", "coin", "value", "weight"] as const).map((key) => (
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
                    const coinId = typeof e.value === "string" ? e.value : e.value.id;
                    const coin = typeof e.value === "string" ? definitions.get(e.value) : e.value;
                    const available = new Map(definitions);
                    const options = Array.from(available.values(), (c) => ({
                      label: name(c),
                      value: c.id,
                    }));
                    if (e.operation === "grant" && e.status === "applied")
                      definitions.set(coinId, e.value);
                    const abbreviation =
                      coin?.abbreviation[editorLang] ||
                      Object.values(coin?.abbreviation ?? {}).find(Boolean);
                    return (
                      <Fragment key={id ?? i}>
                        <Table.Row
                          {...drag?.itemProps}
                          borderTopWidth={drag?.dropPosition === "top" ? "medium" : undefined}
                          borderBottomWidth={drag?.dropPosition === "bottom" ? "medium" : undefined}
                          opacity={last.get(coinId) === i ? 1 : 0.55}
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
                          <Table.Cell>{t(e.operation)}</Table.Cell>
                          <Table.Cell>
                            <HStack>
                              {coin && (
                                <Box rounded="full" bg={coin.color} boxSize={3} flexShrink={0} />
                              )}
                              {coin ? name(coin) : coinId || "—"}
                              {abbreviation && ` (${abbreviation})`}
                            </HStack>
                          </Table.Cell>
                          <Table.Cell>
                            {e.operation === "grant"
                              ? `${formatGold(e.value.value_gp)} ${t("gold")}`
                              : "—"}
                          </Table.Cell>
                          <Table.Cell>
                            {e.operation === "grant" ? formatWeight(e.value.weight_g) : "—"}
                          </Table.Cell>
                        </Table.Row>
                        {row && expanded === id && (
                          <Table.Row>
                            <Table.Cell colSpan={6}>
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
                                        { label: t("revoke"), value: "revoke" },
                                      ] as const
                                    }
                                    value={row.operation}
                                    onValueChange={(op) =>
                                      update(
                                        op === "grant"
                                          ? {
                                              ...row,
                                              operation: "grant",
                                              value: coin ?? newCurrency(),
                                            }
                                          : {
                                              ...row,
                                              operation: "revoke",
                                              value: options.some((o) => o.value === coinId)
                                                ? coinId
                                                : "",
                                            },
                                      )
                                    }
                                  />
                                  <Select.Enum
                                    size="xs"
                                    withinDialog
                                    aria-label={t("coin")}
                                    placeholder={t("coin")}
                                    aria-invalid={!coinId}
                                    options={
                                      row.operation === "grant"
                                        ? [{ label: t("new"), value: ":new" }, ...options]
                                        : options
                                    }
                                    value={
                                      row.operation === "grant" &&
                                      !options.some((o) => o.value === coinId)
                                        ? ":new"
                                        : coinId
                                    }
                                    onValueChange={(key) =>
                                      update(
                                        row.operation === "grant"
                                          ? { ...row, value: available.get(key) ?? newCurrency() }
                                          : { ...row, value: key },
                                      )
                                    }
                                  />
                                </HStack>
                                {row.operation === "grant" && (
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
// New Currency
//------------------------------------------------------------------------------

function newCurrency(): Currency {
  return {
    abbreviation: { en: "NC", it: "NM" },
    color: "#dda923",
    id: createUuid(),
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
  base: { en: "Base", it: "Base" },
  cancel: { en: "Cancel", it: "Annulla" },
  coin: { en: "Currency", it: "Moneta" },
  condition: { en: "Condition", it: "Condizione" },
  custom: { en: "Custom", it: "Personalizzato" },
  gold: { en: "GP", it: "MO" },
  grant: { en: "Grant", it: "Concedi" },
  language: { en: "Language", it: "Lingua" },
  manage: { en: "Currencies", it: "Monete" },
  move: { en: "Move contribution", it: "Sposta contributo" },
  new: { en: "New currency", it: "Nuova moneta" },
  operation: { en: "Operation", it: "Operazione" },
  origin: { en: "Source", it: "Provenienza" },
  remove: { en: "Remove contribution", it: "Rimuovi contributo" },
  revoke: { en: "Revoke", it: "Revoca" },
  save: { en: "Save", it: "Salva" },
  value: { en: "Value", it: "Valore" },
  weight: { en: "Weight", it: "Peso" },
};
