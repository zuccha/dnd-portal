import type { CharacterOptionType } from "~/models/resources/character-option-types/character-option-type";
import type { LocalizedCharacterOptionType } from "~/models/resources/character-option-types/localized-character-option-type";
import PokerCard from "~/ui/poker-card";
import { ResourcePokerCard, type ResourcePokerCardProps } from "../../resource-poker-card";

//------------------------------------------------------------------------------
// Character Option Type Card
//------------------------------------------------------------------------------

export type CharacterOptionTypeCardProps = Omit<
  ResourcePokerCardProps<CharacterOptionType, LocalizedCharacterOptionType>,
  "afterDetails" | "beforeDetails" | "firstPageInfo"
>;

export function CharacterOptionTypeCard({
  localizedResource,
  palette,
  ...rest
}: CharacterOptionTypeCardProps) {
  const fields = [localizedResource.currency, localizedResource.currency_plural].filter(
    ({ value }) => value,
  );

  return (
    <ResourcePokerCard
      beforeDetails={
        fields.length > 0 && <PokerCard.LabeledValues fields={fields} palette={palette} />
      }
      localizedResource={localizedResource}
      palette={palette}
      {...rest}
    />
  );
}

CharacterOptionTypeCard.Placeholder = ResourcePokerCard.Placeholder;
CharacterOptionTypeCard.h = ResourcePokerCard.h;
CharacterOptionTypeCard.w = ResourcePokerCard.w;
