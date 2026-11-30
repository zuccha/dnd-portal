import { Button } from "@chakra-ui/react";
import { Navigate } from "react-router";
import ResourceDecksEmpty from "~/app/body/resource-decks/resource-decks-empty";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceId } from "~/models/catalogue/catalogue";
import { openResourceDeckCreateDialog } from "~/models/resource-decks/resource-deck-dialog-request";
import { Route } from "~/navigation/routes";

//------------------------------------------------------------------------------
// Resource Decks Route
//------------------------------------------------------------------------------

export default function ResourceDecksRoute() {
  const { t } = useI18nLangContext(i18nContext);
  const sourceId = useActiveSourceId();

  if (!sourceId) return <Navigate replace to={Route.Sources} />;

  return (
    <ResourceDecksEmpty
      action={
        <Button onClick={() => openResourceDeckCreateDialog(sourceId)} size="sm">
          {t("create")}
        </Button>
      }
      h="full"
      subtitle={t("empty.subtitle")}
      title={t("empty.title")}
    />
  );
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "create": { en: "Create deck", it: "Crea mazzo" },
  "empty.title": { en: "No deck selected", it: "Nessun mazzo selezionato" },
  "empty.subtitle": {
    en: "Select a deck or create a new one",
    it: "Seleziona un mazzo o creane uno",
  },
  "name.placeholder": { en: "Deck name", it: "Nome del mazzo" },
};
