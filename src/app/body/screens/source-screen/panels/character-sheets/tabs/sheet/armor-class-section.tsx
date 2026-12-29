import { Box, Button, Flex, HStack, Icon, Text, VStack } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { shieldBonus } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Armor Class Section Props
//------------------------------------------------------------------------------

type ArmorClassSectionProps = {
  armorClass: ComputedStatistic;
  editor: StatisticControls;
  onShieldChange: (equipped: boolean) => void;
  palette: Palette;
  shieldEquipped: boolean;
};

//------------------------------------------------------------------------------
// Armor Class Section
//------------------------------------------------------------------------------

export default function ArmorClassSection({
  armorClass,
  editor,
  onShieldChange,
  palette,
  shieldEquipped,
}: ArmorClassSectionProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const accent = { base: palette[800], _dark: palette[100] };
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
        <Box flex={1} />
        <Text fontSize="4xl" fontWeight="semibold" lineHeight={1}>
          <StatisticValue
            editor={editor}
            target="armor_class"
            label={t("armor_class")}
            statistic={armorClass}
          />
        </Text>
        <Flex flex={1} minW={0} position="relative">
          <Button
            type="button"
            size="2xs"
            variant="outline"
            aria-label={ti("shield", formatSigned(shieldBonus))}
            aria-pressed={shieldEquipped}
            cursor="pointer"
            gap={0.5}
            px={1}
            borderColor={accent}
            bg={shieldEquipped ? accent : "transparent"}
            color={shieldEquipped ? "bg.panel" : accent}
            _hover={{ opacity: 0.8 }}
            onClick={() => onShieldChange(!shieldEquipped)}
          >
            <Icon as={ShieldIcon} boxSize={3.5} />
            {formatSigned(shieldBonus)}
          </Button>
        </Flex>
      </HStack>
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
  shield: { en: "<1> Shield", it: "<1> Scudo" },
};
