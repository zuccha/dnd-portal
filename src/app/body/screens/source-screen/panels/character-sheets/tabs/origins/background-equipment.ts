import type { Background } from "~/models/resources/backgrounds/background";

//------------------------------------------------------------------------------
// Background Equipment
//------------------------------------------------------------------------------

export function backgroundEquipment(background: Background, toolVariantId: string | null) {
  if (!toolVariantId) return background.starting_equipment;
  return background.starting_equipment.map((group) =>
    group.map((option) => ({
      ...option,
      equipments: option.equipments.map((item) =>
        item.id === background.tool_proficiency_id ? { ...item, id: toolVariantId } : item,
      ),
    })),
  );
}
