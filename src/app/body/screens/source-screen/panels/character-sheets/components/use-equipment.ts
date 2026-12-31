import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { setInventoryItemState } from "~/models/character-sheets/inventory";
import { useEquipmentAreaOptions } from "~/models/types/equipment-area";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Equipment
//------------------------------------------------------------------------------

export function useEquipment(
  inventory: ComputedCharacterSheet["inventory"],
  capacities: ComputedCharacterSheet["equipment_capacity"],
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void,
) {
  const { lang, t } = useI18nLangContext(labels);
  const [pending, setPending] = useState<string>();
  const names = new Map(
    inventory.items.map((item) => [
      item.id,
      item.name || item.resource?.name[lang] || (item.resource ? t("unnamed") : item.equipment_id),
    ]),
  );

  for (const group of inventory.groups) {
    if (group.id && group.name) {
      names.set(group.id, group.name);
    }
  }
  const duplicates = new Map<string, string[]>();
  for (const entry of inventory.items) {
    const label = names.get(entry.id)!;
    if (!entry.resource?.container || !entry.quantity) continue;
    const siblings = duplicates.get(label) ?? [];
    siblings.push(entry.id);
    duplicates.set(label, siblings);
  }
  for (const [label, ids] of duplicates) {
    if (ids.length > 1) ids.forEach((id, i) => names.set(id, `${label} (${i + 1})`));
  }

  const areas = useEquipmentAreaOptions().map((option) => {
    const assigned = inventory.items.filter(
      (item) => item.equipped && item.equipment_area === option.value,
    );
    const used = assigned.reduce((n, item) => n + item.equipment_cost, 0);
    const statistic = capacities[option.value];
    const capacity = statistic.value ?? 0;
    return {
      ...option,
      assigned,
      limit: capacity < 0 ? Infinity : Math.floor(capacity),
      statistic,
      used,
    };
  });
  function plan(id: string) {
    const item = inventory.items.find((entry) => entry.id === id);
    const area = areas.find((a) => a.value === item?.equipment_area);
    if (!area || !item || item.equipment_cost > area.limit) return;
    return { area, needed: area.used + item.equipment_cost - area.limit };
  }
  const replacement = pending && plan(pending);
  function equip(id: string, active: boolean, replace: string[] = []) {
    if (active) {
      const next = plan(id);
      if (!next) return;
      if (next.needed > 0) {
        if (next.area.limit === 1) replace = next.area.assigned.map((i) => i.id);
        else if (!replace.length) {
          setPending(id);
          return;
        }
      }
    }
    const splitId = createUuid();
    onChange((sheet) => ({
      ...sheet,
      inventory: {
        ...sheet.inventory,
        items: setInventoryItemState(
          "equipped",
          sheet.inventory.items,
          id,
          active,
          splitId,
          replace,
        ),
      },
    }));
    setPending(undefined);
  }

  const dialog =
    pending && replacement
      ? {
          items: replacement.area.assigned.map((i) => ({ cost: i.equipment_cost, id: i.id })),
          names,
          needed: replacement.needed,
          onClose: () => setPending(undefined),
          onSave: (ids: string[]) => equip(pending, true, ids),
        }
      : undefined;
  return { areas, canEquip: (id: string) => !!plan(id), dialog, equip, names };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { unnamed: { en: "<Unnamed>", it: "<Senza Nome>" } };
