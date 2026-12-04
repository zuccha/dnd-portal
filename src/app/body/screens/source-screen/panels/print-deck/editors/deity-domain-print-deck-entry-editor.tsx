import type { LocalizedDeityDomain } from "~/models/resources/deity-domains/localized-deity-domain";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// DeityDomain Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function DeityDomainPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedDeityDomain>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
