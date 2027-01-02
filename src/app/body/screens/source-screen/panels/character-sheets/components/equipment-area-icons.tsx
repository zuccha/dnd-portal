import { createIcon } from "@chakra-ui/react";
import { GemIcon, HandFistIcon, ShirtIcon } from "lucide-react";
import type { EquipmentArea } from "~/models/types/equipment-area";
import type { IconButtonProps } from "~/ui/icon-button";

//------------------------------------------------------------------------------
// Armor Icon
//------------------------------------------------------------------------------

const ArmorIcon = createIcon({
  displayName: "ArmorIcon",
  path: (
    <path
      d="M4 3h5a3 3 0 0 0 6 0h5l2 5-4 2-1 6 1 4-6 2-6-2 1-4-1-6-4-2Z M6 10l1-6m11 6-1-6M7 16l5 1 5-1"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Cloak Icon
//------------------------------------------------------------------------------

const CloakIcon = createIcon({
  displayName: "CloakIcon",
  path: (
    <path
      d="M6 9C6 5 9 2 12 2s6 3 6 7l4 11q-10 4-20 0Z M6 9l6 3 6-3M12 12l-3 9m3-9 3 9"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Boot Icon
//------------------------------------------------------------------------------

const BootIcon = createIcon({
  displayName: "BootIcon",
  path: (
    <path
      d="M4 3h10v4H4z M5 7v11h4l3 1h9v-2q0-3-4-3l-5-4V7 M5 18v3h4v-3m3 1v2h9v-2M13 11l-2 2m5 0-2 2"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Helmet Icon
//------------------------------------------------------------------------------

const HelmetIcon = createIcon({
  displayName: "HelmetIcon",
  path: (
    <path
      d="M4 12V9a8 7 0 0 1 16 0v3l-1 7-5 3v-8l6-2M4 12l6 2v8l-5-3Z M4 9h16M12 2v7"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Glove Icon
//------------------------------------------------------------------------------

const GloveIcon = createIcon({
  displayName: "GloveIcon",
  path: (
    <path
      d="M8 21v-3l-5-7q-1-3 2-2l3 3V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v6l-2 5v3Z M8 18h10"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Equipment Area Icons
//------------------------------------------------------------------------------

export const areaIcons = {
  accessory: GemIcon,
  armor: ArmorIcon,
  cloak: CloakIcon,
  clothing: ShirtIcon,
  footwear: BootIcon,
  gloves: GloveIcon,
  headwear: HelmetIcon,
  held: HandFistIcon,
} satisfies Record<EquipmentArea, IconButtonProps["Icon"]>;

//------------------------------------------------------------------------------
// Equipment Icon
//------------------------------------------------------------------------------

export function equipmentIcon(area: EquipmentArea | null) {
  return area ? areaIcons[area] : ShirtIcon;
}
