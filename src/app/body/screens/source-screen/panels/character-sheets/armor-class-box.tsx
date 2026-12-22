import { HStack, Text } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { shieldBonus } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetBox from "./sheet-box";
import SheetIconCheckbox from "./sheet-icon-checkbox";

//------------------------------------------------------------------------------
// Armor Class Box Props
//------------------------------------------------------------------------------

type ArmorClassBoxProps = {
  armorClass: ComputedStatistic;
  onEquippedChange: (equipped: boolean) => void;
  palette: Palette;
  shieldEquipped: boolean;
};

//------------------------------------------------------------------------------
// Armor Class Box
//------------------------------------------------------------------------------

export default function ArmorClassBox({
  armorClass,
  onEquippedChange,
  palette,
  shieldEquipped,
}: ArmorClassBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox flex={1} title={t("armor_class")} minW={{ base: "full", md: 36 }}>
      <Text fontSize="4xl" fontWeight="semibold" lineHeight="shorter" textAlign="center">
        {armorClass.value ?? "-"}
      </Text>
      <HStack gap={1.5} justify="center" mt={1.5}>
        <SheetIconCheckbox
          checked={shieldEquipped}
          icon={ShieldIcon}
          label={t("equipped")}
          onCheckedChange={onEquippedChange}
          palette={palette}
        />
        <Text fontSize="sm" fontWeight="bold">
          {formatSigned(shieldBonus)}
        </Text>
        <Text fontSize="sm">{t("shield")}</Text>
      </HStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
  equipped: { en: "Shield equipped", it: "Scudo equipaggiato" },
  shield: { en: "Shield", it: "Scudo" },
};
