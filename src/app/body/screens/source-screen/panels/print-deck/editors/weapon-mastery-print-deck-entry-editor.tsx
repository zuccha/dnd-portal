import type { LocalizedWeaponMastery } from "~/models/resources/weapon-masteries/localized-weapon-mastery";
import ResourcePrintDeckEntryEditor from "./resource-print-deck-entry-editor";
import type { PrintDeckEntryEditorProps } from "../print-deck-entry-editor-props";

//------------------------------------------------------------------------------
// Weapon Mastery Print Deck Entry Editor
//------------------------------------------------------------------------------

export default function WeaponMasteryPrintDeckEntryEditor(
  props: PrintDeckEntryEditorProps<LocalizedWeaponMastery>,
) {
  return <ResourcePrintDeckEntryEditor {...props} />;
}
