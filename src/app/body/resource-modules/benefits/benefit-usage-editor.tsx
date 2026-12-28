import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  activationTypeSchema,
  rechargeSchema,
  type Benefit,
} from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { isValidFormula } from "~/models/character-sheets/validate-benefits";
import Input from "~/ui/input";
import Select from "~/ui/select";

//------------------------------------------------------------------------------
// Benefit Usage Editor Props
//------------------------------------------------------------------------------

type BenefitUsageEditorProps = Pick<Benefit, "activation" | "uses"> & {
  choices: Choice[];
  onChange: (patch: Partial<Benefit>) => void;
};

//------------------------------------------------------------------------------
// Benefit Usage Editor
//------------------------------------------------------------------------------

export default function BenefitUsageEditor({
  activation,
  choices,
  uses,
  onChange,
}: BenefitUsageEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const activationOptions = ["none", ...activationTypeSchema.options] as const;

  function updateUses(
    maximum: string | undefined,
    recharge: NonNullable<Benefit["uses"]>["recharge"],
  ) {
    onChange({
      uses:
        maximum || recharge !== "none" ? { maximum: maximum || undefined, recharge } : undefined,
    });
  }

  return (
    <HStack gap={1}>
      <Select.Enum
        minW={0}
        size="xs"
        aria-label={t("activation")}
        options={activationOptions.map((value) => ({
          label: t(value === "none" ? "no_activation" : value),
          value,
        }))}
        value={activation?.type ?? "none"}
        onValueChange={(type) =>
          onChange(
            type === "none" ? { activation: undefined, uses: undefined } : { activation: { type } },
          )
        }
      />
      {activation && (
        <>
          <Input
            size="xs"
            aria-label={t("maximum")}
            placeholder={t("maximum")}
            aria-invalid={!isValidFormula(uses?.maximum, "number", choices)}
            value={uses?.maximum ?? ""}
            onValueChange={(maximum) => updateUses(maximum, uses?.recharge ?? "none")}
          />

          <Select.Enum
            minW={0}
            size="xs"
            aria-label={t("recharge")}
            options={rechargeSchema.options.map((value) => ({
              label: t(value === "none" ? "no_recharge" : value),
              value,
            }))}
            value={uses?.recharge ?? "none"}
            onValueChange={(recharge) => updateUses(uses?.maximum, recharge)}
          />
        </>
      )}
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...benefitLabels,
  activation: { en: "Activation", it: "Attivazione" },
  maximum: { en: "Max uses (formula)", it: "Utilizzi massimi (formula)" },
  no_activation: { en: "No activation", it: "Nessuna Attivazione" },
  no_recharge: { en: "No recharge", it: "Nessuna ricarica" },
  recharge: { en: "Recharge", it: "Ricarica" },
};
