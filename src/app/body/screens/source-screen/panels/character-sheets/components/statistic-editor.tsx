import {
  Box,
  Code,
  Dialog,
  Grid,
  HStack,
  Icon,
  Input,
  Portal,
  Switch,
  Table,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import { LockKeyholeIcon, PlusIcon, XIcon } from "lucide-react";
import { Fragment, useState } from "react";
import DamageTypeSelect from "~/app/body/resource-modules/benefits/damage-type-select";
import FormulaInput from "~/app/body/resource-modules/benefits/formula-input";
import TargetFiltersEditor from "~/app/body/resource-modules/benefits/target-filters-editor";
import TargetFiltersSummary from "~/app/body/resource-modules/benefits/target-filters-summary";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  customContributionSchema,
  type CharacterSheet,
} from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import type {
  ContributionOrigin,
  StatisticContribution,
} from "~/models/character-sheets/contribution";
import { computeDefenses } from "~/models/character-sheets/contributions/defenses";
import {
  isSpeedExemption,
  isSpeedExemptionEntry,
} from "~/models/character-sheets/contributions/speed";
import {
  operationsFor,
  sizeContributionOptions,
  withOperation,
} from "~/models/character-sheets/contributions/targets";
import { equipment } from "~/models/character-sheets/inventory";
import { isQuickProficiency } from "~/models/character-sheets/quick-proficiency";
import { collectContributions } from "~/models/character-sheets/sources/collect";
import { resolveStatistics } from "~/models/character-sheets/statistics/resolve";
import type { WeaponContext } from "~/models/character-sheets/target-filters";
import { hasValidFormula, isValidFormula } from "~/models/character-sheets/validate-benefits";
import {
  useFormatWeaponFilter,
  type WeaponFilter,
} from "~/models/resources/equipment/weapons/weapon-filter";
import { useCreatureAlignmentOptions } from "~/models/types/creature-alignment";
import { useCreatureSizeOptions } from "~/models/types/creature-size";
import Button from "~/ui/button";
import Checkbox from "~/ui/checkbox";
import IconButton from "~/ui/icon-button";
import Select from "~/ui/select";
import SortableListHandle from "~/ui/sortable-list-handle";
import { useSortableList } from "~/ui/use-sortable-list";
import { createUuid } from "~/utils/uuid";
import DefenseFields from "./defense-fields";
import { formatAdditionalDamage, formatDamage } from "./format-damage";
import ProficiencyFields from "./proficiency-fields";
import {
  proficiencyTargets,
  isProficiencyCategory,
  isProficiencyEntry,
  useProficiencyOptions,
} from "./use-proficiency-options";
import { useStatisticPresentation } from "./use-statistic-presentation";
import type { EditableStatistic } from "./statistic-value";

//------------------------------------------------------------------------------
// Statistic Editor Props
//------------------------------------------------------------------------------

type StatisticEditorProps = {
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onClose: () => void;
  onSave: (custom: CharacterSheet["custom"]) => void;
  target: EditableStatistic;
  virtual?: StatisticContribution[];
  weaponContext?: WeaponContext;
};

//------------------------------------------------------------------------------
// Statistic Editor
//------------------------------------------------------------------------------

export default function StatisticEditor({
  catalogue,
  character,
  onClose,
  onSave,
  target,
  virtual,
  weaponContext,
}: StatisticEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const formatFilter = useFormatWeaponFilter();
  const [formal, setFormal] = useState(false);
  const { title, variable, formatFormula, formatValue } = useStatisticPresentation(target, formal);
  const sizes = useCreatureSizeOptions();
  const alignments = useCreatureAlignmentOptions();
  const proficiency = useProficiencyOptions(target);
  const traitOptions =
    target === "size" || target === "carrying_capacity.size"
      ? sizes
      : target === "alignment"
        ? alignments
        : null;
  const defenses = target === "defenses";
  const damage = target.endsWith(".damage");
  const columns = damage ? 6 : 5;
  const damageType = damage ? attackDamageType() : undefined;
  function damageLabel(entry: object) {
    return "damage_type_id" in entry && typeof entry.damage_type_id === "string"
      ? catalogue.damage_type.get(entry.damage_type_id)?.name[lang] || t("missing")
      : damageType;
  }
  const nonNumeric = !!(traitOptions || proficiency || defenses || isSpeedExemption(target));
  const operations = defenses ? [] : operationsFor(target);
  const [expanded, setExpanded] = useState<string>();
  const [custom, setCustom] = useState(character.custom);
  const rows = custom.flatMap((entry, index) => {
    if (entry.target === "feats") return [];
    return (defenses &&
      (entry.target === "damage_defenses" || entry.target === "condition_defenses")) ||
      entry.target === target ||
      proficiency?.types.some((type) => type.value === entry.target)
      ? [{ entry, index, operation: entry.operation }]
      : [];
  });
  const preview = previewStatistic(
    { ...character, custom },
    catalogue,
    target,
    virtual,
    weaponContext,
  );
  const inherited = preview?.contributions
    .filter((c) => c.origin.kind !== "custom")
    .map((entry) =>
      "condition_formula" in entry.origin
        ? { ...entry, condition: entry.origin.condition_formula }
        : entry,
    );
  const parsed = customContributionSchema.array().safeParse(custom);
  const valid =
    parsed.success &&
    preview !== undefined &&
    rows.every(
      ({ entry }) =>
        hasValidFormula(entry) &&
        isValidFormula(entry.condition, "boolean") &&
        (entry.operation !== "add" || isValidFormula(entry.maximum, "number")),
    ) &&
    !preview.contributions.some((c) => c.origin.kind === "custom" && c.status === "error");

  function attackDamageType() {
    if (target === "attacks.unarmed.damage") return t("bludgeoning");
    const origin = virtual?.find((c) => c.origin.kind === "equipment")?.origin;
    if (origin?.kind !== "equipment") return t("inherited");
    const item = character.inventory.items.find((entry) => entry.id === origin.id);
    const weapon = item && catalogue.weapon.get(item.equipment_id);
    if (!weapon?.damage_type) return "—";
    return catalogue.damage_type.get(weapon.damage_type)?.name[lang] || t("missing");
  }

  function source(origin: ContributionOrigin) {
    if (origin.kind === "equipment") {
      const item = character.inventory.items.find((item) => item.id === origin.id);
      const resource = item && equipment(item.equipment_id, catalogue);
      if (resource?.kind === "weapon" && !origin.benefit_id) return t("weapon");
      const benefit = resource?.benefits.find((b) => b.id === origin.benefit_id);
      return [item?.name || resource?.name[lang] || t("equipment"), benefit?.name[lang]]
        .filter(Boolean)
        .join(" · ");
    }
    if (origin.kind === "level")
      return [
        catalogue.character_class.get(origin.class_id)?.name[lang],
        `${t("level")} ${origin.level}`,
      ]
        .filter(Boolean)
        .join(" · ");
    if (origin.kind === "species" || origin.kind === "feat") {
      const resource = catalogue[origin.kind].get(origin.id);
      const benefit = resource?.benefits.find((b) => b.id === origin.benefit_id);
      return [resource?.name[lang] || t(origin.kind), benefit?.name[lang]]
        .filter(Boolean)
        .join(" · ");
    }
    if (origin.kind === "background")
      return catalogue.background.get(origin.id)?.name[lang] || t("background");
    return t(origin.kind);
  }

  function displayValue(value: boolean | number | string | WeaponFilter, key?: string) {
    if (typeof value === "boolean") return t(value ? "enabled" : "disabled");
    if (typeof value === "object") return formatFilter(value) || "—";
    if (proficiency) {
      const options =
        key === "proficiencies.armor_types"
          ? proficiency.armor
          : key === "proficiencies.weapon_types"
            ? proficiency.weapon
            : proficiency.options;
      return options.find((o) => o.value === value)?.label ?? (value ? t("missing") : "—");
    }
    if (typeof value === "number") return formatValue(value);
    return traitOptions?.find((option) => option.value === value)?.label ?? value;
  }

  function result(
    entry: NonNullable<ReturnType<typeof previewStatistic>>["contributions"][number],
  ) {
    if (entry.operation === "note" && entry.status === "applied") return "—";
    const amount =
      ("applied_amount" in entry ? entry.applied_amount : undefined) ??
      ("value" in entry ? entry.value : entry.operation === "grant");
    function valueLabel() {
      if (
        "target" in entry &&
        (entry.target === "damage_defenses" || entry.target === "condition_defenses")
      ) {
        const resources =
          entry.target === "damage_defenses" ? catalogue.damage_type : catalogue.creature_condition;
        const name = (id: string) => resources.get(id)?.name[lang] || t("missing");
        if (!entry.value) return "—";
        if (entry.value !== "all") return name(entry.value);
        return [
          t(entry.target),
          entry.except?.length ? `${t("except")} ${entry.except.map(name).join(", ")}` : "",
        ]
          .join(" ")
          .trim();
      }
      return amount === undefined
        ? null
        : displayValue(amount, "target" in entry ? entry.target : undefined);
    }
    return (
      <Text
        fontSize="sm"
        fontWeight="semibold"
        color={entry.status === "error" ? "fg.error" : undefined}
      >
        {entry.status === "applied" &&
          amount === undefined &&
          ("formula" in entry ? entry.formula : t(entry.operation))}
        {entry.status !== "applied" && t(entry.status)}
        {entry.status !== "applied" && amount !== undefined && " · "}
        {amount !== undefined &&
          entry.operation === "add" &&
          typeof amount === "number" &&
          amount >= 0 &&
          "+"}
        {valueLabel()}
      </Text>
    );
  }

  const sortable = useSortableList(
    rows.map(({ entry }) => entry),
    (id, to) => {
      const ordered = rows.map(({ entry }) => entry);
      const from = ordered.findIndex((entry) => entry.id === id);
      if (from < 0 || from === to) return;
      const [moved] = ordered.splice(from, 1);
      ordered.splice(to, 0, moved!);
      const next = [...custom];
      rows.forEach(({ index }, i) => {
        next[index] = ordered[i]!;
      });
      setCustom(next);
    },
  );

  return (
    <Dialog.Root
      open
      placement="center"
      size="xl"
      scrollBehavior="inside"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header justifyContent="space-between" alignItems="center">
              <HStack wrap="wrap">
                <Dialog.Title>
                  {defenses ? t("defenses") : (proficiency?.title ?? title)}
                </Dialog.Title>
                {variable && (
                  <Code userSelect="all" color="fg.muted" fontSize="sm">
                    {variable}
                  </Code>
                )}
              </HStack>
              <Text fontSize="xl" fontWeight="bold">
                {[
                  proficiency || defenses
                    ? undefined
                    : preview?.value == null
                      ? "—"
                      : damage && typeof preview.value === "number"
                        ? [
                            formatDamage(preview.value, preview.dice),
                            damageType === t("inherited") ? "" : damageType,
                            "additional_damage" in preview &&
                              formatAdditionalDamage(
                                preview.additional_damage,
                                catalogue.damage_type,
                                lang,
                              ),
                          ]
                            .filter(Boolean)
                            .join(" ")
                        : displayValue(preview.value),
                  damage ? undefined : preview?.dice,
                  preview?.advantage && t(preview.advantage),
                ]
                  .filter((v) => v !== undefined && v !== "")
                  .join(" · ")}
              </Text>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={3}>
                {!preview && <Text color="fg.error">{t("cycle")}</Text>}
                <Table.Root size="sm" tableLayout="auto" overflowWrap="anywhere">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader w={9} px={0} />
                      <Table.ColumnHeader>{t("name")}</Table.ColumnHeader>
                      <Table.ColumnHeader>{t("type")}</Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t(nonNumeric ? "condition" : "expression")}
                      </Table.ColumnHeader>
                      {damage && <Table.ColumnHeader>{t("damage_type")}</Table.ColumnHeader>}
                      <Table.ColumnHeader textAlign="end">{t("computed")}</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {inherited?.map((entry, i) => (
                      <Table.Row key={i} opacity={entry.status === "applied" ? 1 : 0.6}>
                        <Table.Cell px={0} textAlign="center">
                          <Icon
                            as={LockKeyholeIcon}
                            boxSize={4}
                            color="fg.muted"
                            aria-label={t("locked")}
                          />
                        </Table.Cell>
                        <Table.Cell fontWeight="semibold">{source(entry.origin)}</Table.Cell>
                        <Table.Cell>{t(entry.operation)}</Table.Cell>
                        <Table.Cell>
                          {nonNumeric
                            ? entry.condition
                              ? formatFormula(entry.condition)
                              : "—"
                            : entry.operation === "note"
                              ? entry.circumstance?.[lang]
                              : "formula" in entry && formatFormula(entry.formula)}
                          {"target_filters" in entry && !!entry.target_filters?.length && (
                            <TargetFiltersSummary filters={entry.target_filters} />
                          )}
                          {!nonNumeric && entry.condition && (
                            <Text fontSize="xs">
                              {t("condition")}: {formatFormula(entry.condition)}
                            </Text>
                          )}
                          {entry.operation === "add" && entry.maximum && (
                            <Text fontSize="xs">
                              {t("maximum")}: {formatFormula(entry.maximum)}
                            </Text>
                          )}
                        </Table.Cell>
                        {damage && <Table.Cell>{damageLabel(entry)}</Table.Cell>}
                        <Table.Cell textAlign="end">{result(entry)}</Table.Cell>
                      </Table.Row>
                    ))}
                    {!rows.length && (
                      <Table.Row>
                        <Table.Cell colSpan={columns}>
                          <Text color="fg.muted" fontSize="sm">
                            {t("empty")}
                          </Text>
                        </Table.Cell>
                      </Table.Row>
                    )}
                    {rows.map(({ entry, index, operation: currentOperation }, i) => {
                      const computed = preview?.contributions.find(
                        (c) => c.origin.kind === "custom" && c.origin.id === entry.id,
                      );
                      function update(value: CharacterSheet["custom"][number]) {
                        setCustom(custom.map((c, j) => (index === j ? value : c)));
                      }
                      const { dragHandleProps, dropPosition, itemProps } = sortable(entry.id, i);
                      const open = expanded === entry.id;
                      const typedDamage =
                        damage &&
                        (entry.operation === "add" ||
                          entry.operation === "add_dice" ||
                          entry.operation === "subtract_dice");
                      const toggle = () => setExpanded(open ? undefined : entry.id);
                      return (
                        <Fragment key={entry.id}>
                          <Table.Row
                            {...itemProps}
                            borderTopWidth={dropPosition === "top" ? "medium" : undefined}
                            borderBottomWidth={dropPosition === "bottom" ? "medium" : undefined}
                            borderColor={dropPosition ? "fg" : undefined}
                            cursor="pointer"
                            onClick={toggle}
                            _hover={{ bg: "bg.muted" }}
                            color={
                              computed && computed.status !== "applied" ? "fg.muted" : undefined
                            }
                          >
                            <Table.Cell
                              px={0}
                              py={0}
                              textAlign="center"
                              cursor="default"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <SortableListHandle
                                h={8}
                                w={8}
                                label={t("move")}
                                {...dragHandleProps}
                              />
                            </Table.Cell>
                            <Table.Cell>
                              <chakra.button
                                type="button"
                                cursor="pointer"
                                textAlign="start"
                                fontWeight="semibold"
                                aria-expanded={open}
                                focusVisibleRing="outside"
                              >
                                {entry.description.trim() ||
                                  t(isQuickProficiency(entry) ? "quick" : "new")}
                              </chakra.button>
                            </Table.Cell>
                            <Table.Cell>{t(entry.operation)}</Table.Cell>
                            <Table.Cell>
                              {nonNumeric
                                ? entry.condition
                                  ? formatFormula(entry.condition)
                                  : "—"
                                : entry.operation === "note"
                                  ? entry.circumstance?.[lang]
                                  : ("formula" in entry && formatFormula(entry.formula)) || "—"}
                              {"target_filters" in entry && !!entry.target_filters?.length && (
                                <TargetFiltersSummary filters={entry.target_filters} />
                              )}
                            </Table.Cell>
                            {damage && <Table.Cell>{damageLabel(entry)}</Table.Cell>}
                            <Table.Cell textAlign="end">
                              {computed ? result(computed) : "—"}
                            </Table.Cell>
                          </Table.Row>
                          {open && (
                            <Table.Row>
                              <Table.Cell colSpan={columns} py={3}>
                                <VStack align="stretch" gap={2}>
                                  <HStack gap={1}>
                                    <Input
                                      size="xs"
                                      placeholder={t("description")}
                                      aria-label={t("description")}
                                      value={entry.description}
                                      onChange={(e) =>
                                        update({ ...entry, description: e.target.value })
                                      }
                                    />

                                    <IconButton
                                      size="xs"
                                      variant="ghost"
                                      Icon={XIcon}
                                      label={t("remove")}
                                      onClick={() =>
                                        setCustom(custom.filter((_, j) => j !== index))
                                      }
                                    />
                                  </HStack>
                                  <Grid
                                    templateColumns={{
                                      base: "1fr",
                                      sm: typedDamage
                                        ? "repeat(3,minmax(0,1fr))"
                                        : "repeat(2,minmax(0,1fr))",
                                    }}
                                    gap={2}
                                  >
                                    {entry.target === "damage_defenses" ||
                                    entry.target === "condition_defenses" ? (
                                      <DefenseFields entry={entry} update={update} />
                                    ) : proficiency && isProficiencyEntry(entry) ? (
                                      <ProficiencyFields
                                        entry={entry}
                                        proficiency={proficiency}
                                        update={update}
                                      />
                                    ) : entry.target === "alignment" ? (
                                      <Select.Enum
                                        withinDialog
                                        size="xs"
                                        aria-label={title}
                                        options={alignments}
                                        value={entry.value}
                                        onValueChange={(value) => update({ ...entry, value })}
                                      />
                                    ) : (
                                      <Select.Enum
                                        withinDialog
                                        gridColumn={
                                          "formula" in entry || "value" in entry
                                            ? undefined
                                            : "1 / -1"
                                        }
                                        size="xs"
                                        minW={0}
                                        aria-label={t("operation")}
                                        options={operations.map((value) => ({
                                          label: t(value),
                                          value,
                                        }))}
                                        value={currentOperation}
                                        onValueChange={(operation) => {
                                          const next = withOperation(entry, operation);
                                          const draft = customContributionSchema.parse({
                                            ...next,
                                            description: entry.description,
                                            id: entry.id,
                                            target_filters: undefined,
                                          });
                                          if (
                                            "target_filters" in next &&
                                            (draft.operation === "note" ||
                                              "formula" in draft ||
                                              draft.operation === "advantage" ||
                                              draft.operation === "disadvantage")
                                          )
                                            draft.target_filters = next.target_filters;
                                          update(draft);
                                        }}
                                      />
                                    )}
                                    {typedDamage && (
                                      <DamageTypeSelect
                                        withinDialog
                                        value={entry.damage_type_id}
                                        onChange={(damage_type_id) =>
                                          update({ ...entry, damage_type_id })
                                        }
                                      />
                                    )}
                                    {(entry.target === "size" ||
                                      entry.target === "carrying_capacity.size") && (
                                      <Select.Enum
                                        withinDialog
                                        size="xs"
                                        aria-label={title}
                                        options={sizeContributionOptions(entry, sizes)}
                                        value={entry.value}
                                        onValueChange={(value) =>
                                          update(
                                            customContributionSchema.parse({ ...entry, value }),
                                          )
                                        }
                                      />
                                    )}
                                    {"formula" in entry &&
                                      (entry.operation === "add_dice" ||
                                      entry.operation === "subtract_dice" ? (
                                        <Input
                                          size="xs"
                                          aria-label={t("dice")}
                                          placeholder="1d4"
                                          value={entry.formula}
                                          aria-invalid={!hasValidFormula(entry)}
                                          onChange={(event) =>
                                            update({ ...entry, formula: event.target.value })
                                          }
                                        />
                                      ) : (
                                        <FormulaInput
                                          size="xs"
                                          placeholder={t("formula")}
                                          aria-label={t("formula")}
                                          value={entry.formula}
                                          aria-invalid={!hasValidFormula(entry)}
                                          onValueChange={(formula) => update({ ...entry, formula })}
                                        />
                                      ))}
                                    <Box
                                      gridColumn={
                                        typedDamage && entry.operation === "add"
                                          ? { base: "1 / -1", sm: "span 2" }
                                          : entry.target === "alignment" ||
                                              entry.operation === "add"
                                            ? undefined
                                            : "1 / -1"
                                      }
                                      minW={0}
                                    >
                                      <FormulaInput
                                        size="xs"
                                        placeholder={t("condition")}
                                        aria-label={t("condition")}
                                        resultType="boolean"
                                        value={entry.condition ?? ""}
                                        aria-invalid={!isValidFormula(entry.condition, "boolean")}
                                        onValueChange={(condition) =>
                                          update({
                                            ...entry,
                                            condition: condition.trim() ? condition : undefined,
                                          })
                                        }
                                      />
                                    </Box>
                                    {entry.operation === "add" && (
                                      <FormulaInput
                                        size="xs"
                                        placeholder={t("maximum")}
                                        aria-label={t("maximum")}
                                        value={entry.maximum ?? ""}
                                        aria-invalid={!isValidFormula(entry.maximum, "number")}
                                        onValueChange={(maximum) =>
                                          update({
                                            ...entry,
                                            maximum: maximum.trim() ? maximum : undefined,
                                          })
                                        }
                                      />
                                    )}
                                  </Grid>
                                  {((!("value" in entry) && !isSpeedExemptionEntry(entry)) ||
                                    entry.target === "damage_defenses" ||
                                    entry.target === "condition_defenses") && (
                                    <VStack align="stretch" gap={1}>
                                      {!("value" in entry) && (
                                        <Input
                                          size="xs"
                                          aria-label={t("circumstance")}
                                          placeholder={t("circumstance")}
                                          value={entry.circumstance?.[lang] ?? ""}
                                          onChange={(event) =>
                                            update({
                                              ...entry,
                                              circumstance: {
                                                ...entry.circumstance,
                                                [lang]: event.target.value || undefined,
                                              },
                                            })
                                          }
                                        />
                                      )}
                                      {entry.operation !== "note" && (
                                        <Checkbox
                                          label={t("situational")}
                                          value={entry.is_situational ?? false}
                                          onValueChange={(checked) =>
                                            update({
                                              ...entry,
                                              is_situational: checked || undefined,
                                            })
                                          }
                                          size="xs"
                                        />
                                      )}
                                    </VStack>
                                  )}
                                  {target.startsWith("attacks.") &&
                                    (entry.operation === "note" ||
                                      "formula" in entry ||
                                      entry.operation === "advantage" ||
                                      entry.operation === "disadvantage") && (
                                      <TargetFiltersEditor
                                        target={target}
                                        value={entry.target_filters}
                                        onChange={(target_filters) =>
                                          update({ ...entry, target_filters })
                                        }
                                      />
                                    )}
                                </VStack>
                              </Table.Cell>
                            </Table.Row>
                          )}
                        </Fragment>
                      );
                    })}
                  </Table.Body>
                </Table.Root>
                <HStack justify="space-between" wrap="wrap">
                  <Switch.Root
                    size="sm"
                    cursor="pointer"
                    checked={formal}
                    onCheckedChange={({ checked }) => setFormal(checked)}
                  >
                    <Switch.HiddenInput />
                    <Switch.Control />
                    <Switch.Label fontWeight="normal" color="fg.muted">
                      {t("formal")}
                    </Switch.Label>
                  </Switch.Root>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      const id = createUuid();
                      setExpanded(id);
                      if (target === "defenses") {
                        setCustom([
                          ...custom,
                          {
                            description: "",
                            id,
                            operation: "resistance",
                            target: "damage_defenses",
                            value: "",
                          },
                        ]);
                        return;
                      }
                      if (isSpeedExemption(target)) {
                        setCustom([
                          ...custom,
                          {
                            description: "",
                            id,
                            operation: preview?.value ? "revoke" : "grant",
                            target,
                          },
                        ]);
                        return;
                      }
                      if (isProficiencyCategory(target)) {
                        setCustom([
                          ...custom,
                          { description: "", id, operation: "grant", target, value: "" },
                        ]);
                        return;
                      }
                      if (
                        target === "size" ||
                        target === "carrying_capacity.size" ||
                        target === "alignment"
                      ) {
                        const value =
                          preview?.value ??
                          (target === "size" || target === "carrying_capacity.size"
                            ? "medium"
                            : "true_neutral");
                        setCustom([
                          ...custom,
                          customContributionSchema.parse({ id, operation: "set", target, value }),
                        ]);
                        return;
                      }
                      const draft = { description: "", formula: "", id, target };
                      setCustom([
                        ...custom,
                        preview?.value === undefined
                          ? { ...draft, operation: "set_base" }
                          : { ...draft, operation: "add" },
                      ]);
                    }}
                  >
                    <PlusIcon />
                    {t("new")}
                  </Button>
                </HStack>
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!valid}
                onClick={() => {
                  if (valid) {
                    onSave(
                      parsed.data.map((entry, index) =>
                        isQuickProficiency(entry) && !character.custom.includes(custom[index]!)
                          ? { ...entry, id: createUuid() }
                          : entry,
                      ),
                    );
                    onClose();
                  }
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
// Preview Statistic
//------------------------------------------------------------------------------

function previewStatistic(
  sheet: CharacterSheet,
  catalogue: SheetCatalogue,
  target: EditableStatistic,
  virtual: StatisticContribution[] = [],
  weaponContext?: WeaponContext,
) {
  const collected = collectContributions(sheet, catalogue);
  try {
    const resolved = resolveStatistics(sheet, collected, catalogue);
    if (target === "defenses")
      return {
        advantage: undefined,
        contributions: computeDefenses(collected.defenses, resolved.values, catalogue)
          .defense_contributions,
        dice: "",
        value: undefined,
      };
    if (isProficiencyCategory(target)) {
      const computed = resolved.proficiencies;
      return {
        advantage: undefined,
        contributions: computed.contributions.filter((c) =>
          proficiencyTargets(target).includes(c.target),
        ),
        dice: "",
        value: undefined,
      };
    }
    if (target === "size" || target === "carrying_capacity.size" || target === "alignment") {
      const computed = resolved.traits;
      return {
        advantage: undefined,
        contributions: computed.trait_contributions.filter((c) => c.target === target),
        dice: "",
        value:
          target === "carrying_capacity.size" ? computed.carrying_capacity.size : computed[target],
      };
    }
    if (isSpeedExemption(target))
      return { ...resolved.speedFlags[target], advantage: undefined, dice: "" };
    return resolved.withEquipment(target, virtual, weaponContext);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Circular dependency:"))
      return undefined;
    throw error;
  }
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  bludgeoning: { en: "Bludgeoning", it: "Contundenti" },
  damage_type: { en: "Damage Type", it: "Tipo di danno" },
  inherited: { en: "Inherited", it: "Ereditato" },
  condition_defenses: { en: "All conditions", it: "Tutte le condizioni" },
  damage_defenses: { en: "All damage", it: "Tutti i danni" },
  disabled: { en: "No", it: "No" },
  enabled: { en: "Yes", it: "Sì" },
  defenses: { en: "Defenses", it: "Difese" },
  except: { en: "except", it: "tranne" },
  immunity: { en: "Immunity", it: "Immunità" },
  resistance: { en: "Resistance", it: "Resistenza" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
  add: { en: "Add", it: "Aggiungi" },
  add_dice: { en: "Add dice", it: "Aggiungi dadi" },
  advantage: { en: "Advantage", it: "Vantaggio" },
  background: { en: "Background", it: "Background" },
  base: { en: "Base", it: "Base" },
  cancel: { en: "Cancel", it: "Annulla" },
  computed: { en: "Value", it: "Valore" },
  condition: { en: "Condition", it: "Condizione" },
  filtered: { en: "Filtered out", it: "Escluso dal filtro" },
  condition_not_met: { en: "Condition not met", it: "Condizione non soddisfatta" },
  circumstance: { en: "Circumstance (optional)", it: "Circostanza (facoltativa)" },
  custom: { en: "Custom contributions", it: "Contributi personalizzati" },
  cycle: { en: "Circular dependency in formulas", it: "Dipendenza circolare nelle formule" },
  default: { en: "Default rule", it: "Regola di base" },
  description: { en: "Description", it: "Descrizione" },
  dice: { en: "Dice", it: "Dadi" },
  disadvantage: { en: "Disadvantage", it: "Svantaggio" },
  empty: { en: "No custom contributions.", it: "Nessun contributo personalizzato." },
  equipment: { en: "Equipment", it: "Equipaggiamento" },
  weapon: { en: "Weapon", it: "Arma" },
  error: { en: "Invalid expression", it: "Espressione non valida" },
  expression: { en: "Formula", it: "Formula" },
  feat: { en: "Feat", it: "Talento" },
  feature: { en: "Feature", it: "Privilegio" },
  formal: { en: "Formal notation", it: "Notazione formale" },
  formula: { en: "Value or formula", it: "Valore o formula" },
  grant: { en: "Grant", it: "Concedi" },
  missing: { en: "Unavailable", it: "Non disponibile" },
  revoke: { en: "Revoke", it: "Revoca" },
  level: { en: "Level", it: "Livello" },
  locked: { en: "Read-only", it: "Sola lettura" },
  move: { en: "Reorder contribution", it: "Riordina contributo" },
  maximum: { en: "Maximum", it: "Massimo" },
  name: { en: "Name", it: "Nome" },
  new: { en: "Contribution", it: "Contributo" },
  operation: { en: "Operation", it: "Operazione" },
  option: { en: "Option", it: "Opzione" },
  overridden: { en: "Overridden", it: "Ignorato" },
  quick: { en: "Quick selection", it: "Selezione rapida" },
  remove: { en: "Remove", it: "Rimuovi" },
  save: { en: "Save", it: "Salva" },
  decrease: { en: "Decrease", it: "Decrementa" },
  increase: { en: "Increase", it: "Incrementa" },
  set: { en: "Set", it: "Imposta" },
  set_base: { en: "Set base value", it: "Imposta valore base" },
  set_base_if_better: { en: "Set base value if better", it: "Imposta valore base se migliore" },
  set_final: { en: "Set final value", it: "Imposta valore finale" },
  set_final_if_better: { en: "Set final value if better", it: "Imposta valore finale se migliore" },
  species: { en: "Species", it: "Specie" },
  subtract_dice: { en: "Subtract dice", it: "Sottrai dadi" },
  superseded: { en: "Superseded", it: "Sovrascritto" },
  note: { en: "Note", it: "Nota" },
  situational: { en: "Situational", it: "Situazionale" },
  type: { en: "Type", it: "Tipo" },
};
