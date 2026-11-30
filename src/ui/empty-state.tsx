import {
  EmptyState as ChakraEmptyState,
  type EmptyStateRootProps as ChakraEmptyStateRootProps,
  VStack,
} from "@chakra-ui/react";
import { type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Empty State
//------------------------------------------------------------------------------

export type EmptyStateProps = ChakraEmptyStateRootProps & {
  action?: ReactNode;
  Icon: LucideIcon;
  subtitle: string;
  title: string;
};

export default function EmptyState({ action, Icon, subtitle, title, ...rest }: EmptyStateProps) {
  return (
    <ChakraEmptyState.Root {...rest}>
      <ChakraEmptyState.Content h="full">
        <ChakraEmptyState.Indicator>
          <Icon />
        </ChakraEmptyState.Indicator>
        <VStack textAlign="center">
          <ChakraEmptyState.Title>{title}</ChakraEmptyState.Title>
          <ChakraEmptyState.Description>{subtitle}</ChakraEmptyState.Description>
        </VStack>
        {action}
      </ChakraEmptyState.Content>
    </ChakraEmptyState.Root>
  );
}
