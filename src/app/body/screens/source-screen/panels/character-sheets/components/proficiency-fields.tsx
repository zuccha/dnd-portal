import { Box, HStack } from "@chakra-ui/react";
import BenefitResourceSearch from "~/app/body/resource-modules/benefits/benefit-resource-search";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type {
  CustomContribution,
  ProficiencyContribution,
} from "~/models/character-sheets/character-sheet";
import { proficiencyText } from "~/models/character-sheets/contributions/proficiencies";
import Input from "~/ui/input";
import Select from "~/ui/select";
import type { useProficiencyOptions } from "./use-proficiency-options";

//------------------------------------------------------------------------------
// Proficiency Fields Props
//------------------------------------------------------------------------------

type ProficiencyFieldsProps = {
  entry: CustomContribution & ProficiencyContribution;
  proficiency: NonNullable<ReturnType<typeof useProficiencyOptions>>;
  update: (entry: CustomContribution) => void;
};

//------------------------------------------------------------------------------
// Proficiency Fields
//------------------------------------------------------------------------------

export default function ProficiencyFields({ entry, proficiency, update }: ProficiencyFieldsProps) {
  const { lang, t } = useI18nLangContext(labels);
  const { armor, options, title, types, weapon } = proficiency;
  return (
    <HStack gridColumn="1 / -1" gap={2} minW={0} wrap="nowrap">
      <Box flex="1 1 0" minW={0}>
        <Select.Enum
          withinDialog
          size="xs"
          aria-label={t("operation")}
          options={operations.map((value) => ({ label: t(value), value }))}
          value={entry.operation}
          onValueChange={(operation) => update({ ...entry, operation })}
        />
      </Box>
      {types.length > 1 && (
        <Box flex="1 1 0" minW={0}>
          <Select.Enum
            minW={0}
            withinDialog
            size="xs"
            aria-label={t("type")}
            options={types}
            value={entry.target}
            onValueChange={(target) => {
              if (target === entry.target) return;
              if (target === "proficiencies.armor_types")
                update({ ...entry, target, value: "light" });
              else if (target === "proficiencies.weapon_types")
                update({ ...entry, target, value: "simple" });
              else if (
                target === "proficiencies.armor_text" ||
                target === "proficiencies.weapon_text"
              )
                update({ ...entry, target, value: {} });
              else update({ ...entry, target, value: "" });
            }}
          />
        </Box>
      )}
      <Box flex="1 1 0" minW={0}>
        {entry.target === "proficiencies.armor_types" ? (
          <Select.Enum
            minW={0}
            withinDialog
            size="xs"
            aria-label={title}
            options={armor}
            value={entry.value}
            onValueChange={(value) => update({ ...entry, value })}
          />
        ) : entry.target === "proficiencies.weapon_types" ? (
          <Select.Enum
            minW={0}
            withinDialog
            size="xs"
            aria-label={title}
            options={weapon}
            value={entry.value}
            onValueChange={(value) => update({ ...entry, value })}
          />
        ) : entry.target === "proficiencies.armor_text" ||
          entry.target === "proficiencies.weapon_text" ? (
          <Input
            minW={0}
            size="xs"
            aria-label={t("text")}
            placeholder={t("text")}
            value={entry.value[lang] ?? proficiencyText(entry.value, lang)}
            aria-invalid={!proficiencyText(entry.value, lang)}
            onValueChange={(value) => update({ ...entry, value: { [lang]: value } })}
          />
        ) : (
          <BenefitResourceSearch
            label={title}
            options={options}
            value={entry.value}
            onChange={(value) => update({ ...entry, value })}
          />
        )}
      </Box>
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Labels
//------------------------------------------------------------------------------

const labels = {
  grant: { en: "Grant", it: "Concedi" },
  operation: { en: "Operation", it: "Operazione" },
  revoke: { en: "Revoke", it: "Revoca" },
  text: { en: "Proficiency", it: "Competenza" },
  type: { en: "Type", it: "Tipo" },
};

//------------------------------------------------------------------------------
// Operations
//------------------------------------------------------------------------------

const operations = ["grant", "revoke"] as const;
