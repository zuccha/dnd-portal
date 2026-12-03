import type { LocalizedAttitude } from "~/models/resources/attitudes/localized-attitude";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Attitude Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function AttitudePrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedAttitude>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
