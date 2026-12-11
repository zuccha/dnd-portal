import { Em, Span } from "@chakra-ui/react";
import { useMemo } from "react";
import { z } from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Resource } from "~/models/resources/resource";
import { resourceKindSchema } from "~/models/types/resource-kind";
import { resourceDetailRoute } from "~/navigation/routes";
import RichText, { type RichTextPattern } from "~/ui/rich-text";
import RouterLink from "~/ui/router-link";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Resource Link Renderer
//------------------------------------------------------------------------------

export type ResourceLinkRenderer = (
  resource: Pick<Resource, "id" | "kind">,
  children: ReactNode,
) => ReactNode;

//------------------------------------------------------------------------------
// Create Resource Link Pattern
//------------------------------------------------------------------------------

export function createResourceLinkPattern(
  resources: Resource[],
  lang: string,
  missingResourceLabel: string,
  linkResources = true,
  renderLink?: ResourceLinkRenderer,
): RichTextPattern {
  return {
    regex: /\[\[([\s\S]+?)\]\]/,
    render: (value) => {
      if (typeof value !== "string") return value;

      const [maybeKind, maybeId = "", fallback = "", override = ""] = value.split(":");

      const kindResult = resourceKindSchema.safeParse(maybeKind);
      const kind = kindResult.success ? kindResult.data : undefined;

      const idResult = z.uuid().safeParse(maybeId);
      const id = idResult.success ? idResult.data : undefined;

      const resource =
        kind && id ? resources.find((entry) => entry.kind === kind && entry.id === id) : undefined;

      function getContent() {
        const text =
          override ||
          resource?.display_name[lang] ||
          resource?.name[lang] ||
          fallback ||
          missingResourceLabel;

        switch (resource?.kind ?? kind) {
          case "creature":
            return <Span fontWeight="bold">{text}</Span>;
          case "spell":
            return <Em>{text}</Em>;
          default:
            return text;
        }
      }

      const content = getContent();

      if (!linkResources || !resource) return content;
      if (renderLink) return renderLink(resource, content);

      return (
        <RouterLink
          display="inline"
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          to={resourceDetailRoute(resource.kind, resource.id)}
        >
          {content}
        </RouterLink>
      );
    },
  };
}

//------------------------------------------------------------------------------
// Use Resource Link Patterns
//------------------------------------------------------------------------------

export function useResourceLinkPatterns(
  resources: Resource[],
  linkResources = true,
  renderLink?: ResourceLinkRenderer,
): RichTextPattern[] {
  const { lang, t } = useI18nLangContext(i18nContext);

  return useMemo(
    () => [
      ...RichText.defaultPatterns,
      createResourceLinkPattern(resources, lang, t("missing_resource"), linkResources, renderLink),
    ],
    [lang, linkResources, renderLink, resources, t],
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  missing_resource: {
    en: "Missing Resource",
    it: "Risorsa Mancante",
  },
};
