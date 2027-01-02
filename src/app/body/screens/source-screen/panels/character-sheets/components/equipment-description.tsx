import { chakra, VStack } from "@chakra-ui/react";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { LocalizedResourceUnion } from "~/models/resources/resource-union";
import type { Palette } from "~/utils/palette";
import BenefitCounters from "./benefit-counters";
import ChoiceDescription from "./choice-description";
import SheetBenefits from "./sheet-benefits";
import SheetDescription from "./sheet-description";
import type { ComponentProps } from "react";

//------------------------------------------------------------------------------
// Equipment Description Props
//------------------------------------------------------------------------------

type EquipmentDescriptionProps = {
  item: ComputedCharacterSheet["inventory"]["items"][number];
  onChange: ComponentProps<typeof SheetBenefits>["onChange"];
  palette: Palette;
  resource?: LocalizedEquipment;
};

//------------------------------------------------------------------------------
// Equipment Description
//------------------------------------------------------------------------------

export default function EquipmentDescription({
  item,
  onChange,
  palette,
  resource,
}: EquipmentDescriptionProps) {
  const { notes } = item;
  const shared = Array.from(item.counters.values()).filter((counter) => counter.shared);
  return (
    <VStack align="stretch" gap={0} divideY="thin">
      {resource && <SheetDescription text={equipmentDetails(resource)} />}
      {resource?.description && (
        <ChoiceDescription answers={item.answers} text={resource.description} />
      )}
      {shared.length > 0 && (
        <chakra.div px={3}>
          <BenefitCounters counters={shared} onChange={onChange} palette={palette} />
        </chakra.div>
      )}
      {item.benefits && (
        <SheetBenefits
          entries={item.benefits}
          benefits={item.benefits}
          choices={item.answers}
          inventoryCounters={item.counters}
          onChange={onChange}
          palette={palette}
        />
      )}
      {notes && <SheetDescription text={notes} />}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Localized Equipment
//------------------------------------------------------------------------------

export type LocalizedEquipment = Extract<
  LocalizedResourceUnion,
  { kind: "weapon" | "armor" | "item" | "tool" }
>;

//------------------------------------------------------------------------------
// Equipment Details
//------------------------------------------------------------------------------

function equipmentDetails(resource: LocalizedEquipment) {
  const rows = [[resource.cost, resource.weight]];
  if (resource.container)
    rows.push([resource.container.capacity, resource.container.weight_multiplier]);
  switch (resource.kind) {
    case "armor":
      rows.push([resource.armor_class], [resource.requirements], [resource.stealth]);
      break;
    case "weapon":
      rows.push(
        [resource.damage, resource.damage_versatile],
        [resource.properties],
        [resource.range, resource.ammunition],
      );
      break;
    case "tool":
      rows.push([resource.ability]);
      break;
    case "item":
      rows.push(
        resource.is_consumable
          ? [resource.usage_count, resource.consumable_status]
          : [resource.usage_count],
      );
      break;
  }
  return [
    `[[${resource.kind}:${resource.id}:${resource.name}]]`,
    resource.descriptor && `__${resource.descriptor}__`,
    ...rows.map((fields) =>
      fields
        .filter((field) => field.value)
        .map((field) => `**${field.label}:** ${field.value}`)
        .join(" · "),
    ),
  ]
    .filter(Boolean)
    .join("\n");
}
