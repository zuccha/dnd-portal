import { chakra, Popover, Portal, VisuallyHidden } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Status Popover Props
//------------------------------------------------------------------------------

type SheetStatusPopoverProps = {
  children: ReactNode;
  summary: ReactNode;
  title: string;
  width?: Popover.ContentProps["width"];
};

//------------------------------------------------------------------------------
// Sheet Status Popover
//------------------------------------------------------------------------------

export default function SheetStatusPopover({
  children,
  summary,
  title,
  width,
}: SheetStatusPopoverProps) {
  return (
    <Popover.Root lazyMount unmountOnExit>
      <Popover.Trigger asChild>
        <chakra.button
          cursor="pointer"
          focusVisibleRing="outside"
          fontSize="sm"
          fontWeight="semibold"
          maxW="full"
          alignSelf="center"
          overflowWrap="anywhere"
          type="button"
          _hover={{ bg: "bg.subtle" }}
          _open={{ bg: "bg.muted" }}
        >
          <VisuallyHidden>{title}: </VisuallyHidden>
          {summary}
        </chakra.button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content aria-label={title} maxW="90vw" width={width}>
            <Popover.Arrow />
            <Popover.Body maxH="70dvh" overflowY="auto">
              {children}
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
