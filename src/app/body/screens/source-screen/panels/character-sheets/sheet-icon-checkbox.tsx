import { Checkbox, Icon } from "@chakra-ui/react";
import type { Palette } from "~/utils/palette";
import type { LucideIcon } from "lucide-react";

//------------------------------------------------------------------------------
// Sheet Icon Checkbox Props
//------------------------------------------------------------------------------

type SheetIconCheckboxProps = {
  checked: boolean;
  icon: LucideIcon;
  label: string;
  onCheckedChange: (checked: boolean) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Sheet Icon Checkbox
//------------------------------------------------------------------------------

export default function SheetIconCheckbox({
  checked,
  icon,
  label,
  onCheckedChange,
  palette,
}: SheetIconCheckboxProps) {
  const accent = { base: palette[800], _dark: palette[100] };

  return (
    <Checkbox.Root
      checked={checked}
      cursor="pointer"
      onCheckedChange={(details) => onCheckedChange(details.checked === true)}
      title={label}
    >
      <Checkbox.HiddenInput aria-label={label} />
      <Checkbox.Control
        bg={checked ? accent : "transparent"}
        borderColor={accent}
        boxSize={4.5}
        color={checked ? "bg.panel" : accent}
        cursor="pointer"
        rounded="sm"
      >
        <Icon as={icon} boxSize={3} />
      </Checkbox.Control>
    </Checkbox.Root>
  );
}
