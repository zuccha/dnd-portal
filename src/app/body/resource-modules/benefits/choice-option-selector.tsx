import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Choice } from "~/models/character-sheets/choices/schema";
import { explicitOptions } from "~/models/character-sheets/choices/sources";
import Select from "~/ui/select";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Choice Option Selector Props
//------------------------------------------------------------------------------

type ChoiceOptionSelectorProps = {
  choices: Choice[];
  value: Choice["requires_option"];
  onChange: (value: Choice["requires_option"]) => void;
};

//------------------------------------------------------------------------------
// Choice Option Selector
//------------------------------------------------------------------------------

export default function ChoiceOptionSelector({
  choices,
  value: requirement,
  onChange,
}: ChoiceOptionSelectorProps) {
  const { lang } = useResourceEditorLang();
  const { t } = useI18nLangContext(i18nContext);
  const parents = choices.filter((c) => explicitOptions(c).length > 0);
  const parent = parents.find((c) => c.id === requirement?.choice_id);
  const label = (o: Pick<Choice, "name" | "key">) =>
    o.name[lang] || Object.values(o.name).find(Boolean) || o.key;
  return (
    <>
      <Select.Enum
        size="xs"
        minW={0}
        aria-label={t("choice")}
        aria-invalid={!!requirement && !parent}
        value={requirement?.choice_id ?? "none"}
        options={[
          { label: t("independent"), value: "none" },
          ...parents.map((c) => ({ label: label(c), value: c.id })),
        ]}
        onValueChange={(id) =>
          onChange(id === "none" ? undefined : { choice_id: id, option_id: "" })
        }
      />
      {requirement && (
        <Select.Enum
          size="xs"
          minW={0}
          placeholder={t("option")}
          aria-invalid={
            !parent || !explicitOptions(parent).some((o) => o.id === requirement.option_id)
          }
          aria-label={t("option")}
          value={requirement.option_id}
          options={
            parent ? explicitOptions(parent).map((o) => ({ label: label(o), value: o.id })) : []
          }
          onValueChange={(option_id) => onChange({ ...requirement, option_id })}
        />
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  choice: { en: "Choice", it: "Scelta" },
  independent: { en: "No choice", it: "Nessuna scelta" },
  option: { en: "Option", it: "Opzione" },
};
