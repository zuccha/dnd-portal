import { Box, Button, Flex, HStack, Icon, Separator, Stack, Text, VStack } from "@chakra-ui/react";
import { ShieldIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { shieldBonus } from "~/models/character-sheets/computed-character-sheet";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import { adjustHitPoints, type HitPoints } from "~/models/character-sheets/hit-points";
import { formatSigned } from "~/utils/number";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetNumberInput from "../../components/sheet-number-input";
import SheetStepButton from "../../components/sheet-step-button";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Hit Points Box Props
//------------------------------------------------------------------------------

type HitPointsBoxProps = {
  armorClass: ComputedStatistic;
  editor: StatisticControls;
  deathSaves: ReactNode;
  defenses: ReactNode;
  hitDice: ReactNode;
  hitPoints: HitPoints;
  maximum: ComputedStatistic;
  onChange: (hitPoints: HitPoints) => void;
  onShieldChange: (equipped: boolean) => void;
  palette: Palette;
  shieldEquipped: boolean;
};

//------------------------------------------------------------------------------
// Hit Points Box
//------------------------------------------------------------------------------

export default function HitPointsBox({
  armorClass,
  editor,
  deathSaves,
  defenses,
  hitDice,
  hitPoints,
  maximum,
  onChange,
  onShieldChange,
  palette,
  shieldEquipped,
}: HitPointsBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const accent = { base: palette[800], _dark: palette[100] };
  const { current, temporary } = hitPoints;
  const limit = Math.max(0, maximum.value ?? 0);
  const changeTemporary = (value: number) => onChange({ current, temporary: Math.max(0, value) });

  return (
    <SheetBox
      w="full"
      headerStart={hitDice}
      headerEnd={deathSaves}
      overflow="hidden"
      title={t("title")}
    >
      <>
        <Stack
          align="center"
          direction={{ base: "column", sm: "row" }}
          flex={1}
          gap={2}
          justify="space-evenly"
          separator={
            <Box
              aria-hidden
              alignSelf="stretch"
              hideBelow="sm"
              borderStartWidth="thin"
              mx={1.5}
              transform="skewX(-17deg)"
            />
          }
          wrap="wrap"
        >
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
          <VStack flex={{ sm: 2 }} gap={0.5} py={2}>
            <Text
              color="fg.muted"
              fontSize="2xs"
              fontWeight="semibold"
              textAlign="center"
              textTransform="uppercase"
            >
              {t("current")}
            </Text>
            {maximum.value === undefined ? (
              "—"
            ) : (
              <HStack gap={3}>
                <Stack direction={{ base: "column", sm: "row" }} gap={1.5}>
                  <SheetStepButton
                    label={ti("damage", "5")}
                    onClick={() => onChange(adjustHitPoints(hitPoints, -5, limit))}
                    palette={palette}
                  >
                    -5
                  </SheetStepButton>
                  <SheetStepButton
                    label={ti("damage", "1")}
                    onClick={() => onChange(adjustHitPoints(hitPoints, -1, limit))}
                    palette={palette}
                  >
                    -1
                  </SheetStepButton>
                </Stack>
                <HStack fontSize="4xl" fontWeight="semibold" gap={0.5} lineHeight={1}>
                  <SheetNumberInput
                    color={current <= limit / 4 ? "fg.error" : "fg"}
                    label={t("current_hp")}
                    max={limit}
                    onValueChange={(value) => onChange({ current: value, temporary })}
                    value={current}
                  />
                  <Text color="fg.muted">/</Text>
                  <Text color="fg.muted">
                    <StatisticValue
                      editor={editor}
                      target={`hit_points.maximum`}
                      label={t("maximum")}
                      statistic={{ ...maximum, value: limit }}
                    />
                  </Text>
                </HStack>
                <Stack direction={{ base: "column", sm: "row" }} gap={1.5}>
                  <SheetStepButton
                    label={ti("heal", "1")}
                    onClick={() => onChange(adjustHitPoints(hitPoints, 1, limit))}
                    palette={palette}
                  >
                    +1
                  </SheetStepButton>
                  <SheetStepButton
                    label={ti("heal", "5")}
                    onClick={() => onChange(adjustHitPoints(hitPoints, 5, limit))}
                    palette={palette}
                  >
                    +5
                  </SheetStepButton>
                </Stack>
              </HStack>
            )}
          </VStack>
          <VStack flex={{ sm: 1 }} gap={0.5} py={2}>
            <Text
              color="fg.muted"
              fontSize="2xs"
              fontWeight="semibold"
              textAlign="center"
              textTransform="uppercase"
            >
              {t("temporary")}
            </Text>
            <HStack gap={3}>
              <SheetStepButton
                label={t("decrease")}
                onClick={() => changeTemporary(temporary - 1)}
                palette={palette}
              >
                -1
              </SheetStepButton>
              <SheetNumberInput
                label={t("temporary_hp")}
                onValueChange={changeTemporary}
                value={temporary}
              />
              <SheetStepButton
                label={t("increase")}
                onClick={() => changeTemporary(temporary + 1)}
                palette={palette}
              >
                +1
              </SheetStepButton>
            </HStack>
          </VStack>
        </Stack>
        <Separator w="full" />
        {defenses}
        {maximum.value !== undefined && (
          <Flex aria-hidden bg="border" h={1.5}>
            <Box bg={{ base: palette[800], _dark: palette[100] }} flex={Math.min(current, limit)} />
            <Box bg={{ base: palette[100], _dark: palette[700] }} flex={temporary} />
            <Box flex={Math.max(0, limit - current)} />
          </Flex>
        )}
      </>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  maximum: { en: "Maximum Hit Points", it: "Punti Ferita Massimi" },
  armor_class: { en: "Armor Class", it: "Classe Armatura" },
  current: { en: "Current HP", it: "Punti Ferita" },
  current_hp: { en: "Current HP", it: "PF attuali" },
  damage: { en: "Take <1> damage", it: "Subisci <1> danni" },
  decrease: { en: "Decrease temporary HP", it: "Riduci PF temporanei" },
  heal: { en: "Heal <1> HP", it: "Recupera <1> PF" },
  increase: { en: "Increase temporary HP", it: "Aumenta PF temporanei" },
  shield: { en: "<1> Shield", it: "<1> Scudo" },
  temporary: { en: "Temporary HP", it: "Temporanei" },
  temporary_hp: { en: "Temporary HP", it: "PF temporanei" },
  title: { en: "Health", it: "Salute" },
};
