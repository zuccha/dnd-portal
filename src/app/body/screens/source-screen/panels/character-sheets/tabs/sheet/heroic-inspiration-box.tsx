import { Text, VStack } from "@chakra-ui/react";
import { StarIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Palette } from "~/utils/palette";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";

//------------------------------------------------------------------------------
// Heroic Inspiration Box Props
//------------------------------------------------------------------------------

type HeroicInspirationBoxProps = {
  heroic: boolean;
  onChange: (value: boolean) => void;
  palette: Palette;
};

//------------------------------------------------------------------------------
// Heroic Inspiration Box
//------------------------------------------------------------------------------

export default function HeroicInspirationBox({
  heroic,
  onChange,
  palette,
}: HeroicInspirationBoxProps) {
  const { t } = useI18nLangContext(labels);
  return (
    <VStack
      bgColor="bg.panel"
      borderColor="border.emphasized"
      borderWidth="thin"
      rounded="md"
      gap={1.5}
      py={2}
    >
      <Text
        color="fg.muted"
        fontSize="2xs"
        fontWeight="semibold"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("heroic")}
      </Text>
      <SheetIconCheckbox
        checked={heroic}
        icon={heroic ? StarIcon : null}
        iconFilled
        label={t("heroic")}
        onCheckedChange={onChange}
        palette={palette}
        size="lg"
      />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  heroic: { en: "Heroic Inspiration", it: "Ispirazione Eroica" },
};
