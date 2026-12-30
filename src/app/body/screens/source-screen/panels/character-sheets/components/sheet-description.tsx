import { Box, Span, VStack } from "@chakra-ui/react";
import { useResourceLinkPatterns } from "~/app/body/resource-modules/resource-link-pattern";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import RichText from "~/ui/rich-text";
import { createRichTextActionBlockPattern } from "~/ui/rich-text-action-block";
import {
  renderRichTextBlocks,
  splitRichTextBlocksIntoParagraphs,
} from "~/ui/rich-text-block-pattern";
import { richTextPageBreakBlockPattern } from "~/ui/rich-text-page-break";
import { createRichTextTableBlockPattern } from "~/ui/rich-text-table-block-pattern";

//------------------------------------------------------------------------------
// Sheet Description Props
//------------------------------------------------------------------------------

type SheetDescriptionProps = {
  unpadded?: boolean;
  selections?: { key: string; value: string; complete?: boolean }[];
  text: string;
};

//------------------------------------------------------------------------------
// Sheet Description
//------------------------------------------------------------------------------

export default function SheetDescription({ selections, text, unpadded }: SheetDescriptionProps) {
  const references = useActiveSourceReferenceResources();
  const links = useResourceLinkPatterns(references);
  const patterns = selections?.length
    ? [
        ...selections.map((selection) => ({
          regex: new RegExp(`(\\[\\[#${selection.key.replaceAll("*", "\\*")}\\]\\])`),
          render: () => (
            <Span
              textDecoration={selection.complete === undefined ? "underline" : undefined}
              textDecorationStyle="dashed"
              bg={
                selection.complete === undefined
                  ? undefined
                  : selection.complete
                    ? "green.subtle"
                    : "yellow.subtle"
              }
            >
              <RichText patterns={links} text={selection.value} />
            </Span>
          ),
        })),
        ...links,
      ]
    : links;
  const blocks = renderRichTextBlocks(text, [
    richTextPageBreakBlockPattern,
    createRichTextActionBlockPattern(patterns),
    createRichTextTableBlockPattern({
      firstRowBackground: "base",
      mode: "grid",
      renderCell: (text) => <RichText patterns={patterns} text={text} />,
    }),
  ]);

  return (
    <VStack
      align="stretch"
      fontSize="sm"
      gap={1}
      lineHeight="short"
      p={unpadded ? 0 : 3}
      overflowX="auto"
    >
      {splitRichTextBlocksIntoParagraphs(blocks).map((block, index) =>
        block.type === "text" ? (
          <RichText key={index} text={block.value} patterns={patterns} />
        ) : (
          block.value != null && <Box key={index}>{block.value}</Box>
        ),
      )}
    </VStack>
  );
}
