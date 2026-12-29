import { HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Palette } from "~/utils/palette";
import SheetNumberInput from "../../components/sheet-number-input";
import SheetStepButton from "../../components/sheet-step-button";

//------------------------------------------------------------------------------
// Temporary Hit Points Section Props
//------------------------------------------------------------------------------

type TemporaryHitPointsSectionProps = {
  onChange: (temporary: number) => void;
  palette: Palette;
  temporary: number;
};

//------------------------------------------------------------------------------
// Temporary Hit Points Section
//------------------------------------------------------------------------------

export default function TemporaryHitPointsSection({
  onChange,
  palette,
  temporary,
}: TemporaryHitPointsSectionProps) {
  const { t } = useI18nLangContext(i18nContext);
  const changeTemporary = (value: number) => onChange(Math.max(0, value));
  return (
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
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  decrease: { en: "Decrease temporary HP", it: "Riduci PF temporanei" },
  increase: { en: "Increase temporary HP", it: "Aumenta PF temporanei" },
  temporary: { en: "Temporary HP", it: "Temporanei" },
  temporary_hp: { en: "Temporary HP", it: "PF temporanei" },
};
