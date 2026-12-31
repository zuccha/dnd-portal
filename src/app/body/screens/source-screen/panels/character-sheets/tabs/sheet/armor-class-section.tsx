import { Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import EquipmentAssignmentDialog from "../../components/equipment-assignment-dialog";
import StatisticValue from "../../components/statistic-value";
import { useEquipment } from "../../components/use-equipment";
import ArmorToggle from "./armor-toggle";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Armor Class Section Props
//------------------------------------------------------------------------------

type ArmorClassSectionProps = {
  computed: ComputedCharacterSheet;
  editor: StatisticControls;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Armor Class Section
//------------------------------------------------------------------------------

export default function ArmorClassSection({
  computed,
  editor,
  onChange,
  palette,
}: ArmorClassSectionProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { inventory, equipment_capacity } = computed;
  const { dialog, equip, names, canEquip } = useEquipment(inventory, equipment_capacity, onChange);
  const options = inventory.items.filter(
    (item) =>
      item.resource?.kind === "armor" && item.quantity > 0 && (item.equipped || canEquip(item.id)),
  );
  const controls = { equip, names, palette };
  return (
    <VStack flex={{ sm: 1 }} gap={0.5} py={2}>
      <Text
        color="fg.muted"
        fontSize="2xs"
        fontWeight="semibold"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("armor_class")}
      </Text>
      <HStack w="full" gap={2.5}>
        <Flex flex={1} justify="end">
          <ArmorToggle
            {...controls}
            kind="armor"
            items={options.filter((i) => i.equipment_area === "armor")}
          />
        </Flex>
        <Text fontSize="4xl" fontWeight="semibold" lineHeight={1}>
          <StatisticValue
            editor={editor}
            target="armor_class"
            label={t("armor_class")}
            statistic={computed.armor_class}
          />
        </Text>
        <Flex flex={1}>
          <ArmorToggle
            {...controls}
            kind="shield"
            items={options.filter((i) => i.equipment_area === "held")}
          />
        </Flex>
      </HStack>
      {dialog && <EquipmentAssignmentDialog {...dialog} />}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
};
