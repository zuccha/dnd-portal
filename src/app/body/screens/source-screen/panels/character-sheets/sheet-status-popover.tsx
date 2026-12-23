import { chakra, Popover, Portal } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Status Popover Props
//------------------------------------------------------------------------------

type SheetStatusPopoverProps = {
  children: ReactNode;
  summary: string;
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
          aria-label={`${title}: ${summary}`}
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
