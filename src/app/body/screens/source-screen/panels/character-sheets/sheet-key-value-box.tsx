import { HStack, Separator, Text, VStack } from "@chakra-ui/react";
import SheetBox from "./sheet-box";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Key Value Box Props
//------------------------------------------------------------------------------

type SheetKeyValueBoxProps = {
  rows: { key: string; label: string; value: ReactNode }[];
  title: string;
};

//------------------------------------------------------------------------------
// Sheet Key Value Box
//------------------------------------------------------------------------------

export default function SheetKeyValueBox({ rows, title }: SheetKeyValueBoxProps) {
  return (
    <SheetBox title={title}>
      <VStack align="stretch" gap={1.5} mx={-2.5} separator={<Separator />}>
        {rows.map(({ key, label, value }) => (
          <HStack key={key} align="baseline" justify="space-between" px={3}>
            <Text color="fg.muted" fontSize="sm">
              {label}
            </Text>
            <Text color="fg.muted" fontSize="sm" fontWeight="semibold" textAlign="right">
              {value}
            </Text>
          </HStack>
        ))}
      </VStack>
    </SheetBox>
  );
}
