import { chakra, Popover, Portal } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import type { Palette } from "~/utils/palette";
import { areaIcons } from "../../components/equipment-area-icons";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";

//------------------------------------------------------------------------------
// Armor Toggle Props
//------------------------------------------------------------------------------

type ArmorToggleProps = {
  equip: (id: string, active: boolean) => void;
  items: ComputedCharacterSheet["inventory"]["items"];
  kind: "armor" | "shield";
  names: Map<string, string>;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Armor Toggle
//------------------------------------------------------------------------------

export default function ArmorToggle({ equip, items, kind, names, palette }: ArmorToggleProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [open, setOpen] = useState(false);
  const active = items.find((item) => item.equipped);
  const first = items[0];
  if (!first) return null;
  const checkbox = (
    <SheetIconCheckbox
      checked={!!active}
      icon={kind === "armor" ? areaIcons.armor : ShieldIcon}
      label={active ? `${t("remove")}: ${names.get(active.id)}` : t(kind)}
      palette={palette}
      size="sm"
      onCheckedChange={() => {
        if (active) equip(active.id, false);
        else if (items.length === 1) equip(first.id, true);
        else setOpen(!open);
      }}
    />
  );
  if (active || items.length === 1) return checkbox;
  return (
    <Popover.Root
      open={open}
      onOpenChange={({ open }) => setOpen(open)}
      positioning={{ placement: "bottom" }}
    >
      <Popover.Anchor asChild>
        <chakra.div display="flex">{checkbox}</chakra.div>
      </Popover.Anchor>
      <Portal>
        <Popover.Positioner>
          <Popover.Content aria-label={t(kind)} w="max-content" maxW="xs">
            <Popover.Arrow />
            <Popover.Body p={1} maxH="60vh" overflowY="auto">
              {[...items]
                .sort((a, b) => names.get(a.id)!.localeCompare(names.get(b.id)!, lang))
                .map((item) => (
                  <chakra.button
                    key={item.id}
                    type="button"
                    display="block"
                    w="full"
                    px={3}
                    py={2}
                    cursor="pointer"
                    textAlign="start"
                    fontSize="sm"
                    _hover={{ bg: "bg.muted" }}
                    onClick={() => {
                      setOpen(false);
                      equip(item.id, true);
                    }}
                  >
                    {names.get(item.id)}
                  </chakra.button>
                ))}
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  armor: { en: "Equip armor", it: "Equipaggia armatura" },
  remove: { en: "Unequip", it: "Disequipaggia" },
  shield: { en: "Equip shield", it: "Equipaggia scudo" },
};
