import { HStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  activationTypeSchema,
  type Benefit,
  type Counter,
} from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import Select from "~/ui/select";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Benefit Usage Editor Props
//------------------------------------------------------------------------------

type BenefitUsageEditorProps = Pick<Benefit, "activation" | "counter_ids"> & {
  counters: Counter[];
  onChange: (patch: Partial<Benefit>) => void;
};

//------------------------------------------------------------------------------
// Benefit Usage Editor
//------------------------------------------------------------------------------

export default function BenefitUsageEditor({
  activation,
  counters,
  counter_ids,
  onChange,
}: BenefitUsageEditorProps) {
  const { t } = useI18nLangContext(i18nContext);
  const { lang } = useResourceEditorLang();
  const activationOptions = ["none", ...activationTypeSchema.options] as const;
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
            type === "none"
              ? { activation: undefined, counter_ids: undefined }
              : { activation: { type } },
          )
        }
      />

      {activation && counters.length > 0 && (
        <Select.Enum
          size="xs"
          minW={0}
          multiple
          aria-label={t("counters")}
          placeholder={t("none")}
          options={counters.map((c) => ({ label: c.name[lang] || c.key, value: c.id }))}
          value={counter_ids ?? []}
          onValueChange={(ids) => onChange({ counter_ids: ids.length ? ids : undefined })}
        />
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
  counters: { en: "Counters", it: "Contatori" },
  no_activation: { en: "No activation", it: "Nessuna Attivazione" },
  none: { en: "No counters", it: "Nessun contatore" },
};
