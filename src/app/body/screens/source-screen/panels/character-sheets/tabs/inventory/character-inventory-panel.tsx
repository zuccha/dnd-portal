import { Box, HStack, SimpleGrid, Switch, Text, VStack } from "@chakra-ui/react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatGrams } from "~/measures/weight";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { createLocalStore } from "~/store/local-store";
import type { Palette } from "~/utils/palette";
import SheetBox from "../../components/sheet-box";
import SheetNumberInput from "../../components/sheet-number-input";
import InventoryItemsTable from "./inventory-items-table";

//------------------------------------------------------------------------------
// Character Inventory Panel Props
//------------------------------------------------------------------------------

type CharacterInventoryPanelProps = {
  palette: Palette;
  inventory: ComputedCharacterSheet["inventory"];
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
};

//------------------------------------------------------------------------------
// Character Inventory Panel
//------------------------------------------------------------------------------

export default function CharacterInventoryPanel({
  inventory,
  onChange,
  palette,
}: CharacterInventoryPanelProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [byContainer, setByContainer] = useGroupedInventory();
  const formatWeight = useFormatGrams();
  const formatGold = new Intl.NumberFormat(lang, { maximumFractionDigits: 10 }).format;
  function changeBalance(id: string, quantity: number) {
    onChange((sheet) => ({
      ...sheet,
      inventory: { ...sheet.inventory, currency: { ...sheet.inventory.currency, [id]: quantity } },
    }));
  }
  return (
    <VStack align="stretch">
      <SheetBox title={t("coins")}>
        <SimpleGrid minChildWidth="10rem" gap={3} p={3}>
          {inventory.currencies.map((coin) => {
            const name = coin.name[lang] || Object.values(coin.name).find(Boolean) || coin.id;
            const abbreviation =
              coin.abbreviation[lang] || Object.values(coin.abbreviation).find(Boolean);
            return (
              <VStack key={coin.id} gap={1}>
                <HStack gap={1.5}>
                  <Box
                    bg={coin.color}
                    boxSize={3}
                    rounded="full"
                    borderWidth="thin"
                    borderColor="blackAlpha.300"
                  />
                  <Text fontWeight="semibold" fontSize="sm">
                    {name}
                  </Text>
                </HStack>
                <HStack align="baseline" gap={1}>
                  <SheetNumberInput
                    label={name}
                    value={coin.quantity}
                    onValueChange={(quantity) => changeBalance(coin.id, quantity)}
                  />
                  <Text color="fg.muted" fontSize="sm">
                    {abbreviation}
                  </Text>
                </HStack>
                <Text fontSize="xs" color="fg.muted">
                  {formatGold(coin.quantity * coin.value_gp)} {t("gold")}
                  {inventory.track_coin_weight &&
                    ` · ${formatWeight(coin.quantity * coin.weight_g)}`}
                </Text>
              </VStack>
            );
          })}
          {!inventory.currencies.length && (
            <Text textAlign="center" color="fg.muted">
              {t("empty")}
            </Text>
          )}
        </SimpleGrid>
        <HStack justify="space-between" wrap="wrap" px={3} py={2}>
          <Switch.Root
            cursor="pointer"
            size="sm"
            checked={inventory.track_coin_weight}
            onCheckedChange={({ checked }) =>
              onChange((sheet) => ({
                ...sheet,
                inventory: { ...sheet.inventory, track_coin_weight: checked },
              }))
            }
          >
            <Switch.HiddenInput />
            <Switch.Control _checked={{ bg: { base: palette[800], _dark: palette[100] } }} />
            <Switch.Label color="fg.muted" fontWeight="normal">
              {t("trackWeight")}
            </Switch.Label>
          </Switch.Root>
          <Text textAlign="end" ms="auto" fontWeight="semibold" fontSize="sm">
            {t("total")}: {formatGold(inventory.value_gp)} {t("gold")}
            {inventory.track_coin_weight && ` · ${formatWeight(inventory.weight_g)}`}
          </Text>
        </HStack>
      </SheetBox>
      <Switch.Root
        alignSelf="end"
        cursor="pointer"
        size="sm"
        checked={byContainer}
        onCheckedChange={({ checked }) => setByContainer(checked)}
      >
        <Switch.HiddenInput />
        <Switch.Label color="fg.muted" fontWeight="normal">
          {t("grouped")}
        </Switch.Label>
        <Switch.Control _checked={{ bg: { base: palette[800], _dark: palette[100] } }} />
      </Switch.Root>
      <InventoryItemsTable byContainer={byContainer} inventory={inventory} palette={palette} />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  coins: { en: "Coins", it: "Monete" },
  empty: { en: "No currencies", it: "Nessuna moneta" },
  grouped: { en: "Group by container", it: "Raggruppa per contenitore" },
  gold: { en: "GP", it: "MO" },
  total: { en: "Total", it: "Totale" },
  trackWeight: { en: "Track coin weight", it: "Traccia peso monete" },
};

//------------------------------------------------------------------------------
// Inventory Grouping
//------------------------------------------------------------------------------

const { use: useGroupedInventory } = createLocalStore(
  "character-sheets.grouped-inventory",
  false,
  z.boolean().parse,
);
