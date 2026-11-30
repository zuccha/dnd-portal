import { Button, Dialog, Input, Portal, Span, VStack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import {
  closeResourceDeckDialog,
  useResourceDeckDialogRequest,
} from "~/models/resource-decks/resource-deck-dialog-request";
import { resourceDeckStore } from "~/models/resource-decks/resource-deck-store";
import { resourceDeckRoute } from "~/navigation/routes";
import CaptionInput from "~/ui/caption-input";
import Select from "~/ui/select";
import { toaster } from "~/ui/toaster";

//------------------------------------------------------------------------------
// Resource Deck Add Dialog
//------------------------------------------------------------------------------

export default function ResourceDeckAddDialog() {
  const { lang, t, tpi } = useI18nLangContext(i18nContext);
  const navigate = useNavigate();
  const request = useResourceDeckDialogRequest();
  const addRequest = request?.type === "add" ? request : undefined;
  const sourceId = request?.source_id;
  const decks = resourceDeckStore.useResourceDecks(sourceId ?? "");
  const sortedDecks = [...decks].sort((a, b) => a.name.localeCompare(b.name, lang));
  const [selectedDeckId, setSelectedDeckId] = useState(newDeckOptionValue);
  const [newDeckName, setNewDeckName] = useState("");
  const creatingDeck = request?.type === "create" || selectedDeckId === newDeckOptionValue;

  useEffect(() => {
    setSelectedDeckId(addRequest ? (decks[0]?.id ?? newDeckOptionValue) : newDeckOptionValue);
    setNewDeckName("");
  }, [addRequest, decks]);

  const close = () => {
    closeResourceDeckDialog();
  };

  const addToDeck = () => {
    const deck = decks.find(({ id }) => id === selectedDeckId);
    if (!addRequest || !deck) return;
    addRequest.resources.forEach(({ id, kind }) =>
      resourceDeckStore.addResourceToDeck(addRequest.source_id, deck.id, { id, kind }),
    );
    toaster.success({
      description: deck.name,
      title: tpi("added_to_deck", addRequest.resources.length, `${addRequest.resources.length}`),
    });
    close();
  };

  const createAndAdd = () => {
    if (!request || !sourceId || !newDeckName.trim()) return;
    const deck = resourceDeckStore.createResourceDeck(sourceId, newDeckName.trim());
    addRequest?.resources.forEach(({ id, kind }) =>
      resourceDeckStore.addResourceToDeck(sourceId, deck.id, { id, kind }),
    );
    if (addRequest) {
      toaster.success({
        description: deck.name,
        title: tpi("added_to_deck", addRequest.resources.length, `${addRequest.resources.length}`),
      });
    }
    if (request.type === "create") navigate(resourceDeckRoute(deck.id));
    close();
  };

  const open = request !== null;

  return (
    <Dialog.Root onOpenChange={({ open: isOpen }) => !isOpen && close()} open={open} size="sm">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{t(addRequest ? "title" : "create_title")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack align="stretch" gap={4}>
                {addRequest && (
                  <Span>
                    {t("resources")}: {addRequest.resources.map(({ name }) => name).join(", ")}.
                  </Span>
                )}
                {addRequest && (
                  <CaptionInput caption={t("deck")} w="full">
                    <Select.Enum
                      onValueChange={setSelectedDeckId}
                      options={[
                        { label: t("new"), value: newDeckOptionValue },
                        ...sortedDecks.map(({ id, name }) => ({ label: name, value: id })),
                      ]}
                      size="sm"
                      value={selectedDeckId || newDeckOptionValue}
                      w="full"
                      withinDialog
                    />
                  </CaptionInput>
                )}
                {creatingDeck && (
                  <CaptionInput caption={t("name")} w="full">
                    <Input
                      onChange={(event) => setNewDeckName(event.target.value)}
                      placeholder={t("name.placeholder")}
                      size="sm"
                      value={newDeckName}
                      w="full"
                    />
                  </CaptionInput>
                )}
              </VStack>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button onClick={close} variant="outline">
                  {t("cancel")}
                </Button>
              </Dialog.ActionTrigger>
              {creatingDeck ? (
                <Button disabled={!newDeckName.trim()} onClick={createAndAdd}>
                  {addRequest ? t("create_add") : t("create")}
                </Button>
              ) : (
                <Button onClick={addToDeck}>{t("add")}</Button>
              )}
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// New Deck Option Value
//------------------------------------------------------------------------------

const newDeckOptionValue = "new";

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "add": { en: "Add", it: "Aggiungi" },
  "added_to_deck/*": {
    en: "<1> resources added to deck",
    it: "Aggiunte <1> risorse al mazzo",
  },
  "added_to_deck/1": {
    en: "1 resource added to deck",
    it: "Aggiunta 1 risorsa al mazzo",
  },
  "cancel": { en: "Cancel", it: "Annulla" },
  "create": { en: "Create deck", it: "Crea mazzo" },
  "create_add": { en: "Create and add", it: "Crea e aggiungi" },
  "create_title": { en: "Create a deck", it: "Crea un mazzo" },
  "deck": { en: "Deck", it: "Mazzo" },
  "name": { en: "Deck name", it: "Nome del mazzo" },
  "name.placeholder": { en: "Deck name", it: "Nome del mazzo" },
  "new": { en: "New deck", it: "Nuovo mazzo" },
  "resources": { en: "Resources", it: "Risorse" },
  "title": { en: "Add resource to a deck", it: "Aggiungi risorsa a un mazzo" },
};
