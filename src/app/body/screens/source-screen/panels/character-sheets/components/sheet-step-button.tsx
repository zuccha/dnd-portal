import { Button } from "@chakra-ui/react";
import type { Palette } from "~/utils/palette";

//------------------------------------------------------------------------------
// Sheet Step Button Props
//------------------------------------------------------------------------------

type SheetStepButtonProps = {
  children: string;
  label: string;
  onClick: () => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Sheet Step Button
//------------------------------------------------------------------------------

export default function SheetStepButton({
  children,
  label,
  onClick,
  palette,
}: SheetStepButtonProps) {
  return (
    <Button
      aria-label={label}
      bg={{ base: palette[50], _dark: palette[800] }}
      color={{ base: palette[800], _dark: palette[50] }}
      cursor="pointer"
      fontSize="xs"
      fontWeight="semibold"
      h={6}
      minW={6}
      onClick={onClick}
      px={1}
      rounded="md"
      type="button"
      _hover={{ bg: { base: palette[100], _dark: palette[700] } }}
    >
      {children}
    </Button>
  );
}
