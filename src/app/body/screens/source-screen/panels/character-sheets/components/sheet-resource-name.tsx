import { Span } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { resourceNameI18nContext, type Resource } from "~/models/resources/resource";
import { resourceDetailRoute } from "~/navigation/routes";
import RouterLink from "~/ui/router-link";

//------------------------------------------------------------------------------
// Sheet Resource Name Props
//------------------------------------------------------------------------------

type SheetResourceNameProps = {
  bold?: boolean;
  resource: Resource | undefined;
};

//------------------------------------------------------------------------------
// Sheet Resource Name
//------------------------------------------------------------------------------

export default function SheetResourceName({ bold, resource }: SheetResourceNameProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  if (!resource) return <Span color="fg.muted">{t("missing_resource")}</Span>;
  return (
    <RouterLink
      color="inherit"
      display="inline"
      fontWeight={bold ? "medium" : "inherit"}
      to={resourceDetailRoute(resource.kind, resource.id)}
    >
      {resource.display_name[lang] || resource.name[lang] || t("name.missing")}
    </RouterLink>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...resourceNameI18nContext,
  missing_resource: { en: "Missing resource", it: "Risorsa mancante" },
};
