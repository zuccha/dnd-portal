import { chakra, HStack, Icon, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { EquipmentArea } from "~/models/types/equipment-area";
import { areaIcons } from "../../components/equipment-area-icons";
import SheetBox from "../../components/sheet-box";
import StatisticValue, { type StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Equipment Slots Box Props
//------------------------------------------------------------------------------

type EquipmentSlotsBoxProps = {
  areas: {
    assigned: ComputedCharacterSheet["inventory"]["items"];
    label: string;
    limit: number;
    statistic: ComputedCharacterSheet["equipment_capacity"][EquipmentArea];
    used: number;
    value: EquipmentArea;
  }[];
  editor: StatisticControls;
  names: Map<string, string>;
  onUnequip: (id: string) => void;
};

//------------------------------------------------------------------------------
// Equipment Slots Box
//------------------------------------------------------------------------------

export default function EquipmentSlotsBox({
  areas,
  editor,
  names,
  onUnequip,
}: EquipmentSlotsBoxProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <SheetBox title={t("title")}>
      {areas.map(({ assigned, label, limit, statistic, used, value }) => (
        <HStack key={value} px={3} py={2} fontSize="sm" align="start">
          <HStack flex={1} color="fg.muted" gap={1.5}>
            <Icon as={areaIcons[value]} boxSize={4} />
            <Text>{label}</Text>
          </HStack>
          <chakra.div textAlign="center" minW={12} color={used > limit ? "fg.error" : undefined}>
            {used}/
            <StatisticValue
              editor={editor}
              label={label}
              statistic={statistic}
              format={(n) => (n < 0 ? "∞" : String(Math.floor(n)))}
              target={`equipment_capacity.${value}`}
            />
          </chakra.div>
          <VStack align="end" gap={1} flex={1.5} minW={0}>
            {assigned.length
              ? assigned.map((item) => (
                  <chakra.button
                    key={item.id}
                    type="button"
                    title={t("unequip")}
                    textAlign="end"
                    cursor="pointer"
                    fontWeight="semibold"
                    overflowWrap="anywhere"
                    _hover={{ textDecoration: "underline" }}
                    onClick={() => onUnequip(item.id)}
                  >
                    {names.get(item.id)}
                  </chakra.button>
                ))
              : "—"}
          </VStack>
        </HStack>
      ))}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  title: { en: "Equipment", it: "Equipaggiamento" },
  unequip: { en: "Unequip", it: "Disequipaggia" },
};
