import { Flex, Separator, Text, VStack, type StackProps } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Box Props
//------------------------------------------------------------------------------

type SheetBoxProps = Omit<StackProps, "title"> & {
  actions?: ReactNode;
  headerStart?: ReactNode;
  headerEnd?: ReactNode;
  reset?: { label: string; onClick: () => void };
  title: ReactNode;
};

//------------------------------------------------------------------------------
// Sheet Box
//------------------------------------------------------------------------------

export default function SheetBox({
  actions,
  children,
  headerStart,
  headerEnd,
  title,
  ...props
}: SheetBoxProps) {
  return (
    <VStack
      align="stretch"
      bg="bg.panel"
      borderWidth="thin"
      className="group"
      gap={0}
      rounded="md"
      separator={<Separator w="full" />}
      {...props}
    >
      <Flex align="center" px={2.5} py={2} position="relative" wrap="wrap">
        {headerStart && (
          <Flex flex={1} minW="max-content">
            {headerStart}
          </Flex>
        )}
        <Text
          flex={1}
          order={{ base: headerStart ? -1 : 0, sm: 0 }}
          w={{ base: "full", sm: "auto" }}
          as="h2"
          alignContent="center"
          fontSize="xs"
          fontWeight="bold"
          textAlign="center"
          textTransform="uppercase"
        >
          {title}
        </Text>
        {actions}
        {headerEnd && (
          <Flex flex={1} minW="max-content" justify="end">
            {headerEnd}
          </Flex>
        )}
      </Flex>

      {children}
    </VStack>
  );
}
