import { Box, Button, Code, HStack, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { equipmentLabels } from "~/models/character-sheets/equipment-variables";
import Input from "~/ui/input";
import { formulaVariables } from "./use-contribution-targets";

//------------------------------------------------------------------------------
// Formula Guide
//------------------------------------------------------------------------------

export default function FormulaGuide() {
  const { t } = useI18nLangContext(i18nContext);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const variables = [
    { label: t("level"), variable: "@level" },
    { label: t("bright_light"), variable: "@bright_light" },
    { label: t("dim_light"), variable: "@dim_light" },
    { label: t("darkness"), variable: "@darkness" },
    ...Object.keys(equipmentLabels).map((variable) => ({ label: t(variable), variable })),
    ...formulaVariables().map(({ target, variable }) => ({ label: target, variable })),
  ];
  const matches = variables.filter(({ label, variable }) =>
    `${label} ${variable}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Box>
      <Button
        variant="plain"
        size="xs"
        type="button"
        px={0}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? t("hide") : t("guide")}
      </Button>
      {open && (
        <VStack align="stretch" fontSize="xs" gap={1} mb={2}>
          <Text>{t("example")}</Text>
          <Text>{t("units")}</Text>
          <Input
            size="xs"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onValueChange={setQuery}
          />
          <VStack align="stretch" maxH={40} overflowY="auto" gap={1}>
            {matches.map(({ variable, label }) => (
              <HStack key={variable} justify="space-between">
                <Code size="xs" userSelect="all">
                  {variable}
                </Code>
                <Text textAlign="right">{label}</Text>
              </HStack>
            ))}
            {!matches.length && <Text>{t("empty")}</Text>}
          </VStack>
        </VStack>
      )}
    </Box>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...equipmentLabels,
  bright_light: { en: "Bright Light", it: "Luce Intensa" },
  darkness: { en: "Darkness", it: "Oscurità" },
  dim_light: { en: "Dim Light", it: "Luce Fioca" },
  empty: { en: "No matching variables.", it: "Nessuna variabile trovata." },
  example: {
    en: "Formula: 10 + @dex_mod. Condition: @level >= 5. Dice: 1d4 (dice operations only).",
    it: "Formula: 10 + @dex_mod. Condizione: @level >= 5. Dadi: 1d4 (solo per le operazioni sui dadi).",
  },
  guide: { en: "Formulas and variables", it: "Formule e variabili" },
  hide: { en: "Hide guide", it: "Nascondi guida" },
  level: { en: "Total character level", it: "Livello totale del personaggio" },
  search: { en: "Search by variable or statistic", it: "Cerca per variabile o statistica" },
  units: {
    en: "Distances in cm. Proficiency: 0 none, 0.5 half, 1 proficient, 2 expertise.",
    it: "Distanze in cm. Competenza: 0 nessuna, 0.5 metà, 1 competente, 2 maestria.",
  },
};
