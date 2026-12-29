import { Grid } from "@chakra-ui/react";
import ContributionValueSelect from "~/app/body/resource-modules/benefits/contribution-value-select";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  characterDefenseSchema,
  type CustomContribution,
  type DefenseContribution,
} from "~/models/character-sheets/character-sheet";
import Input from "~/ui/input";
import Select from "~/ui/select";

//------------------------------------------------------------------------------
// Defense Fields Props
//------------------------------------------------------------------------------

type DefenseFieldsProps = {
  entry: CustomContribution & DefenseContribution;
  update: (entry: CustomContribution) => void;
};

//------------------------------------------------------------------------------
// Defense Fields
//------------------------------------------------------------------------------

export default function DefenseFields({ entry, update }: DefenseFieldsProps) {
  const { lang, t } = useI18nLangContext(labels);
  return (
    <Grid gridColumn="1 / -1" templateColumns="repeat(2,minmax(0,1fr))" gap={2}>
      <Select.Enum
        withinDialog
        size="xs"
        aria-label={t("operation")}
        options={operations.map((value) => ({ label: t(value), value }))}
        value={entry.operation}
        onValueChange={(operation) => update({ ...entry, operation })}
      />
      <Select.Enum
        withinDialog
        size="xs"
        aria-label={t("target")}
        options={targets.map((value) => ({ label: t(value), value }))}
        value={entry.target}
        onValueChange={(target) => {
          if (target !== entry.target) update({ ...entry, except: undefined, target, value: "" });
        }}
      />
      <ContributionValueSelect
        choices={[]}
        entry={entry}
        onChange={(next) => {
          if (next.target === "condition_defenses" || next.target === "damage_defenses")
            update({ ...entry, ...next });
        }}
      />
      <Input
        size="xs"
        placeholder={t("circumstance")}
        aria-label={t("circumstance")}
        value={entry.circumstance?.[lang] ?? ""}
        onValueChange={(text) =>
          update({ ...entry, circumstance: { ...entry.circumstance, [lang]: text || undefined } })
        }
      />
    </Grid>
  );
}

//------------------------------------------------------------------------------
// Operations
//------------------------------------------------------------------------------

const operations = [...characterDefenseSchema.options, "revoke"] as const;

//------------------------------------------------------------------------------
// Targets
//------------------------------------------------------------------------------

const targets = ["damage_defenses", "condition_defenses"] as const;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  circumstance: { en: "Circumstance (optional)", it: "Circostanza (facoltativa)" },
  condition_defenses: { en: "Condition", it: "Condizione" },
  damage_defenses: { en: "Damage", it: "Danno" },
  immunity: { en: "Immunity", it: "Immunità" },
  operation: { en: "Operation", it: "Operazione" },
  resistance: { en: "Resistance", it: "Resistenza" },
  revoke: { en: "Revoke", it: "Revoca" },
  target: { en: "Target", it: "Destinazione" },
  vulnerability: { en: "Vulnerability", it: "Vulnerabilità" },
};
