import { HStack, Text, useMediaQuery } from "@chakra-ui/react";
import { SettingsIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { EquipmentSlot } from "~/models/character-sheets/contributions/equipment-slots";
import IconButton from "~/ui/icon-button";
import SheetBox from "../../components/sheet-box";

//------------------------------------------------------------------------------
// Equipment Slots Box Props
//------------------------------------------------------------------------------

type EquipmentSlotsBoxProps = {
  onEdit: () => void;
  slots: EquipmentSlot[];
};

//------------------------------------------------------------------------------
// Equipment Slots Box
//------------------------------------------------------------------------------

export default function EquipmentSlotsBox({ onEdit, slots }: EquipmentSlotsBoxProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  const sortedSlots = slots
    .map(({ id, name }) => ({
      id,
      label: name[lang] || Object.values(name).find(Boolean) || id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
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
      {sortedSlots.map(({ id, label }) => (
        <HStack key={id} px={3} py={2} justify="space-between" fontSize="sm">
          <Text color="fg.muted" overflowWrap="anywhere">
            {label}
          </Text>
          <Text>—</Text>
        </HStack>
      ))}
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
