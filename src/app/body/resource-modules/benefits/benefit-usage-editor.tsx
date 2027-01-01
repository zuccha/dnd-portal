import { Grid, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { secondsToTime, useTimeUnitOptions } from "~/measures/time";
import {
  activationTypeSchema,
  rechargeEventSchema,
  type Recharge,
  type RechargeEvent,
  type Benefit,
} from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { diceFormulaSchema } from "~/models/character-sheets/contribution";
import type { FormulaReferences } from "~/models/character-sheets/formula";
import {
  validMaximumUses,
  validRechargeFormula,
} from "~/models/character-sheets/validate-benefits";
import Select from "~/ui/select";
import TimeInput from "~/ui/time-input";
import FormulaInput from "./formula-input";

//------------------------------------------------------------------------------
// Benefit Usage Editor Props
//------------------------------------------------------------------------------

type BenefitUsageEditorProps = Pick<Benefit, "activation" | "uses"> & {
  choices: Choice[];
  references?: FormulaReferences;
  onChange: (patch: Partial<Benefit>) => void;
};

//------------------------------------------------------------------------------
// Benefit Usage Editor
//------------------------------------------------------------------------------

export default function BenefitUsageEditor({
  activation,
  choices,
  references,
  uses,
  onChange,
}: BenefitUsageEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const units = useTimeUnitOptions("long");
  const activationOptions = ["none", ...activationTypeSchema.options] as const;

  const rules = uses?.recharge ?? [];
  function updateRule(index: number, patch: Partial<Recharge>) {
    updateUses(
      uses?.maximum,
      rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)),
    );
  }
  function updateUses(maximum: string | undefined, recharge: Recharge[]) {
    onChange({
      uses: maximum || recharge.length ? { maximum: maximum || undefined, recharge } : undefined,
    });
  }

  return (
    <VStack align="stretch" gap={1.5}>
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
              type === "none"
                ? { activation: undefined, uses: undefined }
                : { activation: { type } },
            )
          }
        />
        {activation && (
          <FormulaInput
            size="xs"
            aria-label={t("maximum")}
            placeholder={t("maximum")}
            aria-invalid={!validMaximumUses(uses?.maximum, choices, references)}
            value={uses?.maximum ?? ""}
            onValueChange={(maximum) => updateUses(maximum, rules)}
          />
        )}
        {activation && (
          <Select.Enum
            minW={0}
            size="xs"
            aria-label={t("recharge")}
            multiple
            placeholder={t("no_recharge")}
            options={rechargeEventSchema.options.map((value) => ({ label: t(value), value }))}
            value={rules.map((rule) => rule.event)}
            onValueChange={(events) =>
              updateUses(
                uses?.maximum,
                events.map(
                  (event) => rules.find((rule) => rule.event === event) ?? defaultRecharge(event),
                ),
              )
            }
          />
        )}
      </HStack>
      {rules.length > 0 && (
        <Grid templateColumns="max-content repeat(2, minmax(0, 1fr))" alignItems="center" gap={1}>
          {rules.flatMap(({ amount, condition, dice, event, interval, unit }, index) => [
            event === "random_interval" ? (
              <HStack key={event} gap={1}>
                <Input
                  aria-label={t("dice")}
                  aria-invalid={!diceFormulaSchema.safeParse(dice).success}
                  placeholder="1d8"
                  size="xs"
                  value={dice ?? ""}
                  w={14}
                  onChange={(e) => updateRule(index, { dice: e.target.value })}
                />
                <Select.Enum
                  aria-label={t("unit")}
                  options={units}
                  size="xs"
                  value={unit ?? "hr"}
                  w={24}
                  onValueChange={(unit) => updateRule(index, { unit })}
                />
              </HStack>
            ) : event === "interval" ? (
              <TimeInput
                key={event}
                aria-label={t(event)}
                size="xs"
                w={32}
                initialUnit={secondsToTime(interval ?? 0).unit}
                value={interval ?? 0}
                aria-invalid={!interval || interval < 1}
                onValueChange={(value) => updateRule(index, { interval: value })}
              />
            ) : (
              <Text key={event} fontSize="xs">
                {t(event)}
              </Text>
            ),
            <FormulaInput
              key={`${event}-amount`}
              resultType="recharge"
              size="xs"
              minW={0}
              aria-label={`${t(event)}: ${t("amount")}`}
              placeholder={t("amount")}
              value={amount ?? ""}
              aria-invalid={!validRechargeFormula(amount, "number", choices)}
              onValueChange={(v) => updateRule(index, { amount: v || undefined })}
            />,
            <FormulaInput
              key={`${event}-condition`}
              resultType="boolean"
              size="xs"
              minW={0}
              aria-label={`${t(event)}: ${t("condition")}`}
              placeholder={t("condition")}
              value={condition ?? ""}
              aria-invalid={!validRechargeFormula(condition, "boolean", choices)}
              onValueChange={(v) => updateRule(index, { condition: v || undefined })}
            />,
          ])}
        </Grid>
      )}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Default Recharge
//------------------------------------------------------------------------------

function defaultRecharge(event: RechargeEvent): Recharge {
  if (event === "interval") return { event, interval: 86400 };
  if (event === "random_interval") return { dice: "1d8", event, unit: "hr" };
  return { event };
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...benefitLabels,
  activation: { en: "Activation", it: "Attivazione" },
  amount: { en: "Amount (all)", it: "Quantità (tutti)" },
  condition: { en: "Condition (always)", it: "Condizione (sempre)" },
  dice: { en: "Interval dice", it: "Dadi dell'intervallo" },
  maximum: { en: "Max uses", it: "Utilizzi massimi" },
  no_activation: { en: "No activation", it: "Nessuna Attivazione" },
  no_recharge: { en: "No recharge", it: "Nessuna ricarica" },
  recharge: { en: "Recharge", it: "Ricarica" },
  unit: { en: "Time unit", it: "Unità di tempo" },
};
