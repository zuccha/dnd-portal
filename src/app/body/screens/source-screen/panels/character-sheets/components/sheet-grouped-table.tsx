import { Box, Text, VStack, chakra } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Grouped Table Props
//------------------------------------------------------------------------------

type SheetGroupedTableProps = {
  children: ReactNode;
  empty: ReactNode;
  footer?: ReactNode;
  title: string;
};
//------------------------------------------------------------------------------
// Sheet Grouped Table
//------------------------------------------------------------------------------

export default function SheetGroupedTable({
  children,
  empty,
  footer,
  title,
}: SheetGroupedTableProps) {
  return (
    <VStack align="stretch" gap={0.5}>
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
      <Box bg="bg.panel" borderWidth="thin" roundedBottom="md" h={8} alignContent="center">
        {footer}
      </Box>
    </VStack>
  );
}
