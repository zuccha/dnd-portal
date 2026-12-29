import { HStack, Text, VStack } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { shieldBonus } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Armor Class Box Props
//------------------------------------------------------------------------------

type ArmorClassBoxProps = {
  editor: StatisticControls;
  armorClass: ComputedStatistic;
  onEquippedChange: (equipped: boolean) => void;
  palette: Palette;
  shieldEquipped: boolean;
};

//------------------------------------------------------------------------------
// Armor Class Box
//------------------------------------------------------------------------------

export default function ArmorClassBox({
  editor,
  armorClass,
  onEquippedChange,
  palette,
  shieldEquipped,
}: ArmorClassBoxProps) {
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox flexBasis={44} flexGrow={1} title={t("armor_class")}>
      <VStack flex={1} justify="center" gap={1.5} p={2}>
        <Text fontSize="4xl" fontWeight="semibold" textAlign="center">
          <StatisticValue
            editor={editor}
            target="armor_class"
            label={t("armor_class")}
            statistic={armorClass}
          />
        </Text>
        <HStack gap={1.5} justify="center">
          <SheetIconCheckbox
            checked={shieldEquipped}
            icon={ShieldIcon}
            label={t("equipped")}
            palette={palette}
            onCheckedChange={onEquippedChange}
          />
          <Text fontSize="sm" fontWeight="bold">
            {formatSigned(shieldBonus)}
          </Text>
          <Text fontSize="sm">{t("shield")}</Text>
        </HStack>
      </VStack>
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
