import { HStack, Span, VStack } from "@chakra-ui/react";
import CoinsIcon from "~/icons/coins-icon";
import ScaleIcon from "~/icons/scale-icon";
import type { Equipment } from "~/models/resources/equipment/equipment";
import type { LocalizedEquipment } from "~/models/resources/equipment/localized-equipment";
import Icon from "~/ui/icon";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Equipment Card
//------------------------------------------------------------------------------

export type EquipmentCardProps<E extends Equipment, L extends LocalizedEquipment<E>> = Omit<
  ResourcePokerCardProps<E, L>,
  "firstPageInfo"
> & {
  firstPageInfoRight?: ReactNode;
};

export function EquipmentCard<E extends Equipment, L extends LocalizedEquipment<E>>({
  beforeDetails,
  firstPageInfoRight,
  localizedResource,
  onPageCountChange = () => {},
  palette,
  ...rest
}: EquipmentCardProps<E, L>) {
  return (
    <ResourcePokerCard
      beforeDetails={
        localizedResource.container ? (
          <>
            {beforeDetails}
            <PokerCard.LabeledValues
              fields={[
                localizedResource.container.capacity,
                localizedResource.container.weight_multiplier,
              ]}
              palette={palette}
            />
          </>
        ) : (
          beforeDetails
        )
      }
      firstPageInfo={
        localizedResource.cost.value || localizedResource.weight.value || firstPageInfoRight ? (
          <HStack align="flex-end" justify="space-between" px={PokerCard.rem1000} w="full">
            <VStack align="flex-start" gap={0}>
              {localizedResource.weight.value && (
                <HStack gap={PokerCard.rem0250}>
                  <Icon Icon={ScaleIcon} size="xs" />
                  <Span>{localizedResource.weight.value}</Span>
                </HStack>
              )}

              {localizedResource.cost.value && (
                <HStack gap={PokerCard.rem0250}>
                  <Icon Icon={CoinsIcon} size="xs" />
                  <Span>{localizedResource.cost.value}</Span>
                </HStack>
              )}
            </VStack>

            {firstPageInfoRight}
          </HStack>
        ) : undefined
      }
      localizedResource={localizedResource}
      onPageCountChange={onPageCountChange}
      palette={palette}
      {...rest}
    />
  );
}

EquipmentCard.Placeholder = ResourcePokerCard.Placeholder;
EquipmentCard.h = ResourcePokerCard.h;
EquipmentCard.w = ResourcePokerCard.w;
