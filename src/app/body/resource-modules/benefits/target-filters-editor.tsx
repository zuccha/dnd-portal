import { Button, HStack, Text, VStack } from "@chakra-ui/react";
import { XIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import {
  filterKinds,
  type TargetFilter,
  type TargetFilters,
} from "~/models/character-sheets/target-filters";
import { useWeaponPropertyOptions } from "~/models/types/weapon-property";
import { useWeaponTypeOptions } from "~/models/types/weapon-type";
import IconButton from "~/ui/icon-button";
import Search from "~/ui/search";
import Select from "~/ui/select";
import { normalizeString } from "~/utils/string";
import { targetFilterLabels as labels } from "./target-filter-labels";

//------------------------------------------------------------------------------
// Target Filters Editor Props
//------------------------------------------------------------------------------

type TargetFiltersEditorProps = {
  allowSelf?: boolean;
  onChange: (filters: TargetFilters | undefined) => void;
  target: string;
  value?: TargetFilters;
};

//------------------------------------------------------------------------------
// Target Filters Editor
//------------------------------------------------------------------------------

export default function TargetFiltersEditor({
  allowSelf = false,
  onChange,
  target,
  value = [],
}: TargetFiltersEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const properties = useWeaponPropertyOptions();
  const categories = useWeaponTypeOptions();
  const resources = useActiveSourceReferenceResources();
  const kinds = filterKinds(target, allowSelf)
    .map((kind) => ({ label: t(kind), value: kind }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
  if (!kinds.length) return null;
  const defaultKind = target === "attacks.unarmed.damage" ? "damage_type" : "weapon_category";
  const comparison = (["is", "is_not"] as const).map((value) => ({ label: t(value), value }));
  function fields(filter: TargetFilter, update: (next: TargetFilter) => void) {
    if (filter.kind === "self") return null;
    const operator =
      filter.kind === "weapon_property" ? (
        <Select.Enum
          withinDialog
          size="xs"
          minW={0}
          aria-label={t("operator")}
          options={(["any", "all", "none"] as const).map((value) => ({ label: t(value), value }))}
          value={filter.operator}
          onValueChange={(operator) => update({ ...filter, operator })}
        />
      ) : (
        <Select.Enum
          withinDialog
          size="xs"
          minW={0}
          aria-label={t("operator")}
          options={comparison}
          value={filter.operator}
          onValueChange={(operator) => update({ ...filter, operator })}
        />
      );
    switch (filter.kind) {
      case "weapon_kind":
        return (
          <>
            {operator}
            <Select.Enum
              withinDialog
              size="xs"
              minW={0}
              aria-label={t(filter.kind)}
              options={(["melee", "ranged"] as const).map((value) => ({ label: t(value), value }))}
              value={filter.value}
              onValueChange={(value) => update({ ...filter, value })}
            />
          </>
        );
      case "grip":
        return (
          <>
            {operator}
            <Select.Enum
              withinDialog
              size="xs"
              minW={0}
              aria-label={t("grip")}
              options={(["one_handed", "two_handed"] as const).map((value) => ({
                label: t(value),
                value,
              }))}
              value={filter.value}
              onValueChange={(value) => update({ ...filter, value })}
            />
          </>
        );
      case "weapon_category":
        return (
          <>
            {operator}
            <Select.Enum
              multiple
              withinDialog
              size="xs"
              minW={0}
              aria-label={t(filter.kind)}
              aria-invalid={!filter.values.length}
              options={categories}
              value={filter.values}
              onValueChange={(values) => update({ ...filter, values })}
            />
          </>
        );
      case "weapon_property":
        return (
          <>
            {operator}
            <Select.Enum
              multiple
              withinDialog
              size="xs"
              minW={0}
              aria-label={t(filter.kind)}
              aria-invalid={!filter.values.length}
              options={properties}
              value={filter.values}
              onValueChange={(values) => update({ ...filter, values })}
            />
          </>
        );
      case "damage_type":
      case "weapon": {
        const options = resources
          .filter((r) => r.kind === filter.kind)
          .map((r) => ({ label: translate(r.name, lang), value: r.id }))
          .sort((a, b) => a.label.localeCompare(b.label, lang));
        return (
          <>
            {operator}
            <Search
              multiple
              withinDialog
              size="xs"
              aria-label={t(filter.kind)}
              aria-invalid={!filter.values.length}
              emptyLabel={t(filter.kind === "weapon" ? "empty" : "no_damage_types")}
              options={options}
              value={filter.values}
              placeholder={
                options
                  .filter((o) => filter.values.includes(o.value))
                  .map((o) => o.label)
                  .join(", ") || t(filter.kind)
              }
              onFilter={(item, query) =>
                normalizeString(item.label).includes(normalizeString(query))
              }
              onValueChange={(values) => update({ ...filter, values })}
            />
          </>
        );
      }
    }
  }
  return (
    <VStack align="stretch" gap={1}>
      <HStack justify="space-between">
        <Text fontSize="xs" fontWeight="medium">
          {t("filters")}
        </Text>
        <Button
          size="2xs"
          h={5}
          variant="ghost"
          onClick={() => onChange([...value, { all: [initialFilter(defaultKind)] }])}
        >
          {t("group")}
        </Button>
      </HStack>
      {value.map(({ all }, index) => {
        function change(filters: TargetFilter[]) {
          const next = value.flatMap((group, i) =>
            i !== index ? [group] : filters.length ? [{ all: filters }] : [],
          );
          onChange(next.length ? next : undefined);
        }
        return (
          <VStack key={index} align="stretch" gap={1}>
            {all.map((filter, i) => {
              const update = (next: TargetFilter) =>
                change(all.map((f, j) => (i === j ? next : f)));
              return (
                <HStack key={i} gap={1}>
                  <Select.Enum
                    withinDialog
                    size="xs"
                    minW={0}
                    aria-label={t("filter")}
                    options={kinds}
                    value={filter.kind}
                    onValueChange={(kind) => update(initialFilter(kind))}
                  />
                  {fields(filter, update)}
                  <IconButton
                    size="xs"
                    variant="ghost"
                    Icon={XIcon}
                    label={t("remove")}
                    onClick={() => change(all.filter((_, j) => i !== j))}
                  />
                </HStack>
              );
            })}
            <Button
              alignSelf="end"
              size="2xs"
              h={5}
              variant="ghost"
              onClick={() => change([...all, initialFilter(defaultKind)])}
            >
              {t("add")}
            </Button>
          </VStack>
        );
      })}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Initial Filter
//------------------------------------------------------------------------------

function initialFilter(kind: TargetFilter["kind"]): TargetFilter {
  switch (kind) {
    case "self":
      return { kind };
    case "weapon_kind":
      return { kind, operator: "is", value: "ranged" };
    case "damage_type":
    case "weapon":
      return { kind, operator: "is", values: [] };
    case "weapon_category":
      return { kind, operator: "is", values: ["simple"] };
    case "weapon_property":
      return { kind, operator: "any", values: ["light"] };
    case "grip":
      return { kind, operator: "is", value: "one_handed" };
  }
}
