import { HStack, Span, VStack } from "@chakra-ui/react";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useSources } from "~/models/catalogue/catalogue";
import { openResourceDeckCreateDialog } from "~/models/resource-decks/resource-deck-dialog-request";
import { resourceDeckStore, type ResourceDeck } from "~/models/resource-decks/resource-deck-store";
import { resourceDeckRoute } from "~/navigation/routes";
import ConfirmationDialog from "~/ui/confirmation-dialog";
import IconButton from "~/ui/icon-button";
import SectionHeading from "~/ui/section-heading";
import ResourceDeckAddDialog from "../panels/resource-decks/resource-deck-add-dialog";
import { smallScreenMediaQuery } from "../responsive-sidebar-default";
import SectionButton from "./section-button";
import { useSidebarSetCollapsed } from "./sidebar-state";

//------------------------------------------------------------------------------
// Sidebar Resource Decks Props
//------------------------------------------------------------------------------

type SidebarResourceDecksProps = {
  sourceId?: string;
};

//------------------------------------------------------------------------------
// Sidebar Resource Decks
//------------------------------------------------------------------------------

export default function SidebarResourceDecks({ sourceId }: SidebarResourceDecksProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const route = useLocation().pathname;
  const navigate = useNavigate();
  const setSidebarCollapsed = useSidebarSetCollapsed();
  const decks = resourceDeckStore.useResourceDecks(sourceId ?? "");
  const sortedDecks = [...decks].sort((a, b) => a.name.localeCompare(b.name, lang));
  const allDecks = resourceDeckStore.useAllResourceDecks();
  const [orphanToDelete, setOrphanToDelete] = useState<{
    deck: ResourceDeck;
    source_id: string;
  } | null>(null);
  const sources = useSources();
  const sourceIds = new Set(sources.map(({ id }) => id));
  const orphanedDecksBySource = Object.entries(allDecks).filter(
    ([id, sourceDecks]) => !sourceIds.has(id) && sourceDecks.length > 0,
  );

  const navigateToDeck = (deckId: string) => {
    navigate(resourceDeckRoute(deckId));
    if (globalThis.matchMedia?.(smallScreenMediaQuery).matches) {
      setSidebarCollapsed(true);
    }
  };

  return (
    <>
      <VStack align="stretch" gap={0} px={2} w="full">
        <HStack
          align="center"
          fontSize="sm"
          h="var(--chakra-sizes-9)"
          justify="space-between"
          lineHeight="1.25rem"
          px={3.5}
          w="full"
        >
          <SectionHeading color="fg.muted">{t("list")}</SectionHeading>
          <IconButton
            Icon={PlusIcon}
            disabled={!sourceId}
            label={t("create")}
            onClick={() => sourceId && openResourceDeckCreateDialog(sourceId)}
            size="xs"
            variant="ghost"
          />
        </HStack>
        {sortedDecks.map((deck) => (
          <SectionButton
            active={route === resourceDeckRoute(deck.id)}
            key={deck.id}
            label={deck.name}
            onClick={() => navigateToDeck(deck.id)}
          />
        ))}
        {sourceId && !decks.length && (
          <Span color="fg.muted" fontSize="sm" px={2}>
            {t("empty")}
          </Span>
        )}
        {orphanedDecksBySource.length > 0 && (
          <VStack align="stretch" gap={1} mt={3} w="full">
            <Span color="fg.muted" fontSize="xs" fontWeight="medium" px={2}>
              {t("orphaned")}
            </Span>
            {orphanedDecksBySource.flatMap(([orphanSourceId, sourceDecks]) =>
              sourceDecks.map((deck) => (
                <HStack gap={1} key={deck.id} px={2} w="full">
                  <VStack align="flex-start" flex={1} gap={0} minW={0}>
                    <Span fontSize="sm" truncate w="full">
                      {deck.name}
                    </Span>
                    <Span color="fg.muted" fontSize="xs" truncate w="full">
                      {deck.source?.name[lang] || deck.source?.code || orphanSourceId}
                    </Span>
                  </VStack>
                  <IconButton
                    Icon={Trash2Icon}
                    colorPalette="red"
                    label={t("delete_orphan")}
                    onClick={() => setOrphanToDelete({ deck, source_id: orphanSourceId })}
                    size="2xs"
                    variant="ghost"
                  />
                </HStack>
              )),
            )}
          </VStack>
        )}
      </VStack>
      <ResourceDeckAddDialog />
      <ConfirmationDialog
        cancelText={t("delete_cancel")}
        confirmText={t("delete_confirm")}
        description={t("delete_description")}
        onCancel={() => setOrphanToDelete(null)}
        onConfirm={() => {
          if (orphanToDelete) {
            resourceDeckStore.deleteResourceDeck(orphanToDelete.source_id, orphanToDelete.deck.id);
          }
          setOrphanToDelete(null);
        }}
        open={orphanToDelete !== null}
        title={t("delete_title")}
      />
    </>
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  create: {
    en: "Create deck",
    it: "Crea mazzo",
  },
  delete_cancel: {
    en: "Cancel",
    it: "Annulla",
  },
  delete_confirm: {
    en: "Delete deck",
    it: "Elimina mazzo",
  },
  delete_description: {
    en: "This deck and its contents will be deleted. This action cannot be undone.",
    it: "Il mazzo e il suo contenuto verranno eliminati. L'azione non può essere annullata.",
  },
  delete_orphan: {
    en: "Delete orphaned deck",
    it: "Elimina mazzo orfano",
  },
  delete_title: {
    en: "Delete orphaned deck?",
    it: "Eliminare il mazzo orfano?",
  },
  empty: {
    en: "No decks yet.",
    it: "Nessun mazzo.",
  },
  list: {
    en: "Your decks",
    it: "I tuoi mazzi",
  },
  orphaned: {
    en: "Decks without a source",
    it: "Mazzi senza fonte",
  },
};
