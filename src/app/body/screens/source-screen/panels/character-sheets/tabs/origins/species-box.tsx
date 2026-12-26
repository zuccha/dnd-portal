import { Box, VStack } from "@chakra-ui/react";
import { useResourceLinkPatterns } from "~/app/body/resource-modules/resource-link-pattern";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import { speciesStore } from "~/models/resources/species/species-store";
import RichText from "~/ui/rich-text";
import { createRichTextActionBlockPattern } from "~/ui/rich-text-action-block";
import {
  renderRichTextBlocks,
  splitRichTextBlocksIntoParagraphs,
} from "~/ui/rich-text-block-pattern";
import { richTextPageBreakBlockPattern } from "~/ui/rich-text-page-break";
import { createRichTextTableBlockPattern } from "~/ui/rich-text-table-block-pattern";
import SheetBox from "../../components/sheet-box";

//------------------------------------------------------------------------------
// Species Box Props
//------------------------------------------------------------------------------

type SpeciesBoxProps = { id: string };

//------------------------------------------------------------------------------
// Species Box
//------------------------------------------------------------------------------

export default function SpeciesBox({ id }: SpeciesBoxProps) {
  const { t, ti } = useI18nLangContext(i18nContext);
  const species = useLocalizedSpecies(id);
  const references = useActiveSourceReferenceResources();
  const patterns = useResourceLinkPatterns(references);
  const blocks = renderRichTextBlocks(species?.description ?? "", [
    richTextPageBreakBlockPattern,
    createRichTextActionBlockPattern(patterns),
    createRichTextTableBlockPattern({
      firstRowBackground: "base",
      mode: "grid",
      renderCell: (text) => <RichText patterns={patterns} text={text} />,
    }),
  ]);

  return (
    <SheetBox title={ti("species", species?.name ?? t("missing"))}>
      <VStack align="stretch" fontSize="sm" gap={1} lineHeight="short" p={3} overflowX="auto">
        {splitRichTextBlocksIntoParagraphs(blocks).map((block, index) =>
          block.type === "text" ? (
            <RichText key={index} text={block.value} patterns={patterns} />
          ) : (
            block.value != null && <Box key={index}>{block.value}</Box>
          ),
        )}
      </VStack>
    </SheetBox>
  );
}

//------------------------------------------------------------------------------
// Species Store
//------------------------------------------------------------------------------

const { useLocalizedResource: useLocalizedSpecies } = speciesStore;

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  missing: { en: "Unavailable", it: "Non disponibile" },
  species: { en: "Species: <1>", it: "Specie: <1>" },
};
