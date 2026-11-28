import { HStack, Span } from "@chakra-ui/react";
import type { CharacterOption } from "~/models/resources/character-options/character-option";
import type { LocalizedCharacterOption } from "~/models/resources/character-options/localized-character-option";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Character Option Card
//------------------------------------------------------------------------------

export type CharacterOptionCardProps = Omit<
  ResourcePokerCardProps<CharacterOption, LocalizedCharacterOption>,
  "afterDetails" | "beforeDetails" | "firstPageInfo"
>;

export function CharacterOptionCard({
  localizedResource,
  onPageCountChange = () => {},
  palette,
  ...rest
}: CharacterOptionCardProps) {
  const beforeDetailsFields = [
    ...(localizedResource.minimum_class_level.value ? [localizedResource.minimum_class_level] : []),
    ...(localizedResource.prerequisite.value ? [localizedResource.prerequisite] : []),
  ];

  return (
    <ResourcePokerCard
      beforeDetails={
        beforeDetailsFields.length > 0 && (
          <PokerCard.LabeledValues fields={beforeDetailsFields} palette={palette} />
        )
      }
      firstPageInfo={
        localizedResource.cost.value && (
          <HStack justify="center" w="full">
            <Span>{localizedResource.cost.value}</Span>
          </HStack>
        )
      }
      localizedResource={localizedResource}
      onPageCountChange={onPageCountChange}
      palette={palette}
      {...rest}
    />
  );
}

CharacterOptionCard.Placeholder = ResourcePokerCard.Placeholder;
CharacterOptionCard.h = ResourcePokerCard.h;
CharacterOptionCard.w = ResourcePokerCard.w;
