import { chakra, HStack, VStack, Text, useMediaQuery } from "@chakra-ui/react";
import { SettingsIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import IconButton from "~/ui/icon-button";
import SheetBox from "../../components/sheet-box";

//------------------------------------------------------------------------------
// Equipment Slots Box Props
//------------------------------------------------------------------------------

type EquipmentSlotsBoxProps = {
  onEdit: () => void;
  items: ComputedCharacterSheet["inventory"]["items"];
  names: Map<string, string>;
  onItem: (id: string) => void;
  onSlot: (id: string) => void;
  slots: { id: string; label: string }[];
};

//------------------------------------------------------------------------------
// Equipment Slots Box
//------------------------------------------------------------------------------

export default function EquipmentSlotsBox({
  items,
  names,
  onEdit,
  onItem,
  onSlot,
  slots,
}: EquipmentSlotsBoxProps) {
  const { t } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  return (
    <SheetBox
      title={t("title")}
      actions={
        <IconButton
          Icon={SettingsIcon}
          opacity={hover ? 0 : 1}
          _groupHover={{ opacity: 1 }}
          _groupFocusWithin={{ opacity: 1 }}
          aria-label={t("manage")}
          label={t("manage")}
          position="absolute"
          insetEnd={1}
          size="2xs"
          variant="ghost"
          cursor="pointer"
          onClick={onEdit}
        />
      }
    >
      {slots.map(({ id, label }) => {
        const assigned = items.filter((item) => item.active_slots.includes(id));
        return (
          <HStack key={id} px={3} py={2} justify="space-between" fontSize="sm" align="start">
            <chakra.div flex={1} minW={0}>
              <chakra.button
                type="button"
                textAlign="start"
                cursor="pointer"
                color="fg.muted"
                overflowWrap="anywhere"
                _hover={{ textDecoration: "underline" }}
                onClick={() => onSlot(id)}
              >
                {label}
              </chakra.button>
            </chakra.div>
            {assigned.length ? (
              <VStack align="end" gap={1} flex={1.5} minW={0}>
                {assigned.map((item) => (
                  <chakra.button
                    key={item.id}
                    type="button"
                    textAlign="end"
                    cursor="pointer"
                    fontWeight="semibold"
                    overflowWrap="anywhere"
                    _hover={{ textDecoration: "underline" }}
                    onClick={() => onItem(item.id)}
                  >
                    {names.get(item.id)}
                  </chakra.button>
                ))}
              </VStack>
            ) : (
              <Text>—</Text>
            )}
          </HStack>
        );
      })}
      {!slots.length && (
        <Text fontSize="sm" fontStyle="italic" color="fg.muted" textAlign="center" py={2}>
          {t("empty")}
        </Text>
      )}
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  empty: { en: "No equipment slots", it: "Nessuna area di equipaggiamento" },
  manage: { en: "Manage equipment slots", it: "Gestisci aree di equipaggiamento" },
  title: { en: "Equipment", it: "Equipaggiamento" },
};
