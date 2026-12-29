import { HStack, Separator, Text, VStack } from "@chakra-ui/react";
import SheetBox from "./sheet-box";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Key Value Box Props
//------------------------------------------------------------------------------

type SheetKeyValueBoxProps = {
  actions?: ReactNode;
  rows: { key: string; label: string; value: ReactNode }[];
  title: string;
};

//------------------------------------------------------------------------------
// Sheet Key Value Box
//------------------------------------------------------------------------------

export default function SheetKeyValueBox({ actions, rows, title }: SheetKeyValueBoxProps) {
  return (
    <SheetBox actions={actions} title={title}>
      <VStack
        align="stretch"
        flex={1}
        gap={1.5}
        justify="center"
        py={1.5}
        separator={<Separator />}
      >
        {rows.map(({ key, label, value }) => (
          <HStack key={key} align="baseline" justify="space-between" px={2.5}>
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
