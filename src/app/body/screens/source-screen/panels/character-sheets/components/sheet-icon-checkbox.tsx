import { Checkbox, Icon, type createIcon } from "@chakra-ui/react";
import type { Palette } from "~/utils/palette";
import { sheetIconCheckboxSizes } from "./sheet-icon-checkbox-sizes";
import type { LucideIcon } from "lucide-react";

//------------------------------------------------------------------------------
// Sheet Icon Checkbox Props
//------------------------------------------------------------------------------

type SheetIconCheckboxProps = {
  checked: boolean;
  disabled?: boolean;
  icon: LucideIcon | ReturnType<typeof createIcon> | null;
  iconFilled?: boolean;
  inactiveBg?: string;
  label: string;
  onCheckedChange: (checked: boolean) => void;
  palette: Palette;
  size?: keyof typeof sheetIconCheckboxSizes;
};

//------------------------------------------------------------------------------
// Sheet Icon Checkbox
//------------------------------------------------------------------------------

export default function SheetIconCheckbox({
  checked,
  disabled = false,
  icon,
  iconFilled = false,
  inactiveBg = "transparent",
  label,
  onCheckedChange,
  palette,
  size = "xs",
}: SheetIconCheckboxProps) {
  const accent = { base: palette[800], _dark: palette[100] };
  const dimensions = sheetIconCheckboxSizes[size];

  return (
    <Checkbox.Root
      checked={checked}
      disabled={disabled}
      cursor={disabled ? "not-allowed" : "pointer"}
      onCheckedChange={(details) => onCheckedChange(details.checked === true)}
      title={label}
    >
      <Checkbox.HiddenInput aria-label={label} />
      <Checkbox.Control
        bg={checked ? accent : inactiveBg}
        borderColor={accent}
        boxSize={dimensions.control}
        color={checked ? "bg.panel" : accent}
        cursor={disabled ? "not-allowed" : "pointer"}
        rounded="sm"
      >
        {icon && (
          <Icon
            as={icon}
            boxSize={dimensions.icon}
            fill={iconFilled ? "currentColor" : undefined}
          />
        )}
      </Checkbox.Control>
    </Checkbox.Root>
  );
}
