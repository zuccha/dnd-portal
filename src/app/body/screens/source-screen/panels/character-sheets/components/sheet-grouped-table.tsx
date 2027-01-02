import { Box, Text, VStack, chakra } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Grouped Table Props
//------------------------------------------------------------------------------

type SheetGroupedTableProps = {
  actions?: ReactNode;
  children: ReactNode;
  empty?: ReactNode;
  footer?: ReactNode;
  title: string;
};
//------------------------------------------------------------------------------
// Sheet Grouped Table
//------------------------------------------------------------------------------

export default function SheetGroupedTable({
  actions,
  children,
  empty,
  footer,
  title,
}: SheetGroupedTableProps) {
  return (
    <VStack align="stretch" gap={0.5}>
      <Box className="group" position="relative">
        <Text
          as="h2"
          bg="bg.panel"
          borderWidth="thin"
          roundedTop="md"
          fontSize="xs"
          fontWeight="bold"
          h={8}
          alignContent="center"
          textAlign="center"
          textTransform="uppercase"
        >
          {title}
        </Text>
        {actions && (
          <Box position="absolute" insetEnd={1} insetY={0} alignContent="center">
            {actions}
          </Box>
        )}
      </Box>
      {!children && (
        <Text bg="bg.panel" borderWidth="thin" p={2} fontSize="sm" color="fg.muted">
          {empty}
        </Text>
      )}
      {children && (
        <chakra.table w="full" borderCollapse="collapse" fontSize="sm" aria-label={title}>
          {children}
        </chakra.table>
      )}
      {footer && (
        <Box bg="bg.panel" borderWidth="thin" roundedBottom="md" h={8} alignContent="center">
          {footer}
        </Box>
      )}
    </VStack>
  );
}
