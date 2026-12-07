import { Box, Separator, Span, Table, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Resource } from "~/models/resources/resource";
import RichText from "~/ui/rich-text";
import { createRichTextActionBlockPattern } from "~/ui/rich-text-action-block";
import {
  renderRichTextBlocks,
  splitRichTextBlocksIntoParagraphs,
} from "~/ui/rich-text-block-pattern";
import { italic, richTextHeadingRegExp } from "~/ui/rich-text-page";
import { richTextPageBreakBlockPattern } from "~/ui/rich-text-page-break";
import { createRichTextTableBlockPattern } from "~/ui/rich-text-table-block-pattern";
import { useResourceLinkPatterns } from "./resource-link-pattern";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Resources Table Description Row Props
//------------------------------------------------------------------------------

type ResourcesTableDescriptionRowProps = {
  columnCount: number;
  description: string;
  resourceReferences: Resource[];
};

//------------------------------------------------------------------------------
// Resources Table Description Row
//------------------------------------------------------------------------------

export default function ResourcesTableDescriptionRow({
  columnCount,
  description,
  resourceReferences,
}: ResourcesTableDescriptionRowProps) {
  const { t } = useI18nLangContext(i18nContext);
  const richTextPatterns = useResourceLinkPatterns(resourceReferences);
  const descriptionPatterns = richTextPatterns.map((pattern) =>
    pattern.regex === richTextHeadingRegExp
      ? {
          ...pattern,
          render: (value: ReactNode) => (
            <>
              <Span display="block" fontSize="lg" fontWeight="medium" lineHeight="short" mt={2}>
                {value}
              </Span>
              <Separator mb={1} />
            </>
          ),
        }
      : pattern,
  );
  const descriptionBlocks = renderRichTextBlocks(description, [
    richTextPageBreakBlockPattern,
    createRichTextActionBlockPattern(descriptionPatterns),
    createRichTextTableBlockPattern({
      firstRowBackground: "base",
      mode: "grid",
      renderCell: (value) => (
        <RichText
          display="inline"
          overflowWrap="normal"
          patterns={descriptionPatterns}
          text={value}
          whiteSpace="normal"
        />
      ),
    }),
  ]);
  const descriptionParagraphs = splitRichTextBlocksIntoParagraphs(descriptionBlocks);

  return (
    <Table.Row bgColor="bg.muted" w="full">
      <Table.Cell colSpan={columnCount}>
        <Box contain="inline-size" w="full">
          <VStack align="flex-start" gap={1} minW={0} w="full">
            {description ? (
              descriptionParagraphs.map((block, blockIndex) => {
                if (block.type === "rendered" && block.value == null) return null;
                if (block.type === "text" && !block.value.trim()) {
                  return <Box h="1lh" key={blockIndex} w="full" />;
                }

                return (
                  <Box key={blockIndex} w="full">
                    {block.type === "rendered" ? (
                      block.value
                    ) : (
                      <RichText
                        display="block"
                        overflowWrap="anywhere"
                        patterns={descriptionPatterns}
                        text={block.value}
                        whiteSpace="normal"
                      />
                    )}
                  </Box>
                );
              })
            ) : (
              <RichText
                display="block"
                overflowWrap="anywhere"
                patterns={descriptionPatterns}
                text={t("description.missing")}
                whiteSpace="normal"
              />
            )}
          </VStack>
        </Box>
      </Table.Cell>
    </Table.Row>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "description.missing": {
    en: italic("No details."),
    it: italic("Nessuna descrizione."),
  },
};
