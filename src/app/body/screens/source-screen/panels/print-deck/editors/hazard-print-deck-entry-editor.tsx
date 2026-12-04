import type { LocalizedHazard } from "~/models/resources/hazards/localized-hazard";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Hazard Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function HazardPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedHazard>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
