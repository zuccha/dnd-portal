import { Flex, Text, type FlexProps } from "@chakra-ui/react";
import { RotateCcwIcon } from "lucide-react";
import IconButton from "~/ui/icon-button";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Sheet Box Props
//------------------------------------------------------------------------------

type SheetBoxProps = FlexProps & {
  headerStart?: ReactNode;
  headerEnd?: ReactNode;
  reset?: { label: string; onClick: () => void };
  title: string;
};

//------------------------------------------------------------------------------
// Sheet Box
//------------------------------------------------------------------------------

export default function SheetBox({
  children,
  headerStart,
  headerEnd,
  reset,
  title,
  ...props
}: SheetBoxProps) {
  return (
    <Flex
      as="section"
      bg="bg.panel"
      borderWidth="thin"
      className="group"
      direction="column"
      minW={0}
      px={2.5}
      py={2}
      rounded="md"
      {...props}
    >
      <Flex
        align="center"
        wrap="wrap"
        borderBottomWidth="thin"
        mx={-2.5}
        pb={2}
        position="relative"
        px={2.5}
      >
        {reset && (
          <IconButton
            Icon={RotateCcwIcon}
            aria-label={reset.label}
            boxSize={5}
            insetStart={2.5}
            label={reset.label}
            minW={0}
            onClick={reset.onClick}
            opacity={{ base: 1, md: 0 }}
            position="absolute"
            size="2xs"
            variant="ghost"
            _focusVisible={{ opacity: 1 }}
            _groupHover={{ opacity: 1 }}
          />
        )}
        {headerStart && (
          <Flex flex={1} minW="max-content">
            {headerStart}
          </Flex>
        )}
        <Text
          flex={headerStart || headerEnd ? "0 1 auto" : 1}
          order={{ base: headerStart ? -1 : 0, sm: 0 }}
          w={{ base: "full", sm: "auto" }}
          as="h2"
          alignContent="center"
          fontSize="xs"
          fontWeight="bold"
          minH={4.5}
          px={reset ? 5 : 0}
          textAlign="center"
          textTransform="uppercase"
        >
          {title}
        </Text>
        {headerEnd && (
          <Flex flex={1} minW="max-content" justify="end">
            {headerEnd}
          </Flex>
        )}
      </Flex>
      <Flex direction="column" flex={1} justify="center" minW={0} pt={2}>
        {children}
      </Flex>
    </Flex>
  );
}
