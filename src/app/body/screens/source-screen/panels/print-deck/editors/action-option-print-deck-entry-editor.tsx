import type { LocalizedActionOption } from "~/models/resources/action-options/localized-action-option";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Action Option Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function ActionOptionPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedActionOption>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
