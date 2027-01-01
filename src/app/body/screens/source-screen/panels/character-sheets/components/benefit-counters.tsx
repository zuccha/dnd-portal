import { HStack, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import BenefitUses from "./benefit-uses";
import { useFormatRecharge } from "./use-format-recharge";
import type { ComponentProps } from "react";

//------------------------------------------------------------------------------
// Benefit Counters Props
//------------------------------------------------------------------------------

type BenefitCountersProps = Pick<ComponentProps<typeof BenefitUses>, "onChange" | "palette"> & {
  counters: NonNullable<ComponentProps<typeof BenefitUses>["counter"]>[];
};

//------------------------------------------------------------------------------
// Benefit Counters
//------------------------------------------------------------------------------

export default function BenefitCounters({ counters, onChange, palette }: BenefitCountersProps) {
  const { lang } = useI18nLangContext({});
  const format = useFormatRecharge();
  return (
    <VStack align="stretch" gap={1} py={2}>
      {counters.map((counter) => {
        const name = counter.name[lang] || Object.values(counter.name).find(Boolean) || "—";
        return (
          <HStack key={counter.id} justify="space-between">
            <Text fontSize="sm">{name}</Text>
            <BenefitUses counter={counter} label={name} onChange={onChange} palette={palette} />
            {counter.recharge.length > 0 && (
              <Text fontSize="sm" color="fg.muted">
                {format(counter.recharge)}
              </Text>
            )}
          </HStack>
        );
      })}
    </VStack>
  );
}
