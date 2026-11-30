import { LayersIcon } from "lucide-react";
import EmptyState from "~/ui/empty-state";
import type { EmptyStateRootProps } from "@chakra-ui/react";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Resource Decks Empty Props
//------------------------------------------------------------------------------

export type ResourceDecksEmptyProps = EmptyStateRootProps & {
  action?: ReactNode;
  subtitle: string;
  title: string;
};

//------------------------------------------------------------------------------
// Resource Decks Empty
//------------------------------------------------------------------------------

export default function ResourceDecksEmpty({
  action,
  subtitle,
  title,
  ...rest
}: ResourceDecksEmptyProps) {
  return (
    <EmptyState action={action} Icon={LayersIcon} subtitle={subtitle} title={title} {...rest} />
  );
}
