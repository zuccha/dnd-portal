import type { LocalizedCharacterOptionType } from "~/models/resources/character-option-types/localized-character-option-type";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Character Option Type Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function CharacterOptionTypePrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedCharacterOptionType>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
