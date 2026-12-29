import { HStack, Text, VStack } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { SheetCatalogue } from "~/models/character-sheets/choices/resources";
import { shieldBonus } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import StatisticEditor from "../../components/statistic-editor";
import StatisticValue from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Armor Class Box Props
//------------------------------------------------------------------------------

type ArmorClassBoxProps = {
  armorClass: ComputedStatistic;
  catalogue: SheetCatalogue;
  character: CharacterSheet;
  onCustomChange: (custom: CharacterSheet["custom"]) => void;
  onEquippedChange: (equipped: boolean) => void;
  palette: Palette;
  shieldEquipped: boolean;
};

//------------------------------------------------------------------------------
// Armor Class Box
//------------------------------------------------------------------------------

export default function ArmorClassBox({
  armorClass,
  catalogue,
  character,
  onCustomChange,
  onEquippedChange,
  palette,
  shieldEquipped,
}: ArmorClassBoxProps) {
  const [editing, setEditing] = useState(false);
  const { t } = useI18nLangContext(i18nContext);

  return (
    <SheetBox flexBasis={44} flexGrow={1} title={t("armor_class")}>
      <VStack gap={1.5} p={2}>
        <Text fontSize="4xl" fontWeight="semibold" textAlign="center">
          <StatisticValue
            label={t("armor_class")}
            onClick={() => setEditing(true)}
            palette={palette}
            statistic={armorClass}
          />
        </Text>
        <HStack gap={1.5} justify="center">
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
      </VStack>
      {editing && (
        <StatisticEditor
          catalogue={catalogue}
          character={character}
          title={t("armor_class")}
          target="armor_class"
          onClose={() => setEditing(false)}
          onSave={onCustomChange}
        />
      )}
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
