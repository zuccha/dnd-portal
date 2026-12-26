import { Fragment } from "react";
import { useI18nLang } from "~/i18n/i18n-lang";
import type { Resource } from "~/models/resources/resource";
import SheetResourceName from "../../components/sheet-resource-name";

//------------------------------------------------------------------------------
// Proficiency List Props
//------------------------------------------------------------------------------

type ProficiencyListProps = {
  entries: { resource: Resource | undefined; value: string }[];
};

//------------------------------------------------------------------------------
// Proficiency List
//------------------------------------------------------------------------------

export default function ProficiencyList({ entries }: ProficiencyListProps) {
  const [lang] = useI18nLang();
  if (!entries.length) return "—";
  const named = entries.map(({ resource, value }) => ({
    name: resource?.display_name[lang] || resource?.name[lang] || "",
    resource,
    value,
  }));
  named.sort((a, b) => a.name.localeCompare(b.name, lang));
  return named.map(({ resource, value }, index) => (
    <Fragment key={value}>
      {index > 0 && ", "}
      <SheetResourceName resource={resource} />
    </Fragment>
  ));
}
