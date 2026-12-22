import { Box, Flex, Text, type FlexProps } from "@chakra-ui/react";

//------------------------------------------------------------------------------
// Sheet Box Props
//------------------------------------------------------------------------------

type SheetBoxProps = FlexProps & { title: string };

//------------------------------------------------------------------------------
// Sheet Box
//------------------------------------------------------------------------------

export default function SheetBox({ children, title, ...props }: SheetBoxProps) {
  return (
    <Flex
      as="section"
      bg="bg.panel"
      borderWidth="thin"
      direction="column"
      minW={0}
      px={2.5}
      py={2}
      rounded="md"
      {...props}
    >
      <Box borderBottomWidth="thin" pb={1}>
        <Text
          as="h2"
          alignContent="center"
          fontSize="xs"
          fontWeight="bold"
          lineHeight="shorter"
          minH={4.5}
          textAlign="center"
          textTransform="uppercase"
        >
          {title}
        </Text>
      </Box>
      <Flex direction="column" flex={1} justify="center" minW={0} pt={2}>
        {children}
      </Flex>
    </Flex>
  );
}
