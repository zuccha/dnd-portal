import type { LocalizedAction } from "~/models/resources/actions/localized-action";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Action Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function ActionPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedAction>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
