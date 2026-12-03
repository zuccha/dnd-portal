import type { LocalizedCreatureCondition } from "~/models/resources/creature-conditions/localized-creature-condition";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Creature Condition Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function CreatureConditionPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedCreatureCondition>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
