import type { CreatureFamily } from "~/models/resources/creature-families/creature-family";
import type { CreatureFamilyFormData } from "~/models/resources/creature-families/creature-family-form";
import { planeStore } from "~/models/resources/planes/plane-store";
import { useCreatureHabitatOptions } from "~/models/types/creature-habitat";
import { useCreatureTreasureOptions } from "~/models/types/creature-treasure";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createMultipleSelectEnumField,
  createMultipleSelectIdsField,
  createTextareaField,
} from "../resource-editor-form";
import { useResourceEditorLang } from "../resource-editor-language-context";

//------------------------------------------------------------------------------
// Creature Family Editor Props
//------------------------------------------------------------------------------

type CreatureFamilyEditorProps = {
  resource: CreatureFamily;
  sourceId: string;
};

//------------------------------------------------------------------------------
// Create Creature Family Editor
//------------------------------------------------------------------------------

export function createCreatureFamilyEditor(form: Form<CreatureFamilyFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Habitats Field
  //----------------------------------------------------------------------------

  const HabitatsField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Habitats", it: "Habitat" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    useField: form.createUseField("habitats"),
    useOptions: useCreatureHabitatOptions,
  });

  //----------------------------------------------------------------------------
  // Lair Effects Field
  //----------------------------------------------------------------------------

  const LairEffectsField = createTextareaField({
    i18nContext: {
      label: { en: "Lair Effects", it: "Effetti della Tana" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    inputProps: { rows: 5 },
    translatable: true,
    useField: form.createUseField("lair_effects"),
  });

  //----------------------------------------------------------------------------
  // Treasures Field
  //----------------------------------------------------------------------------

  const TreasuresField = createMultipleSelectEnumField({
    i18nContext: {
      label: { en: "Treasures", it: "Tesori" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    useField: form.createUseField("treasures"),
    useOptions: useCreatureTreasureOptions,
  });

  //----------------------------------------------------------------------------
  // Plane IDs Field
  //----------------------------------------------------------------------------

  const PlaneIdsField = createMultipleSelectIdsField({
    i18nContext: {
      label: { en: "Planes", it: "Piani" },
      placeholder: { en: "None", it: "Nessuno" },
    },
    useField: form.createUseField("plane_ids"),
    useOptions: planeStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Creature Family Editor
  //----------------------------------------------------------------------------

  return function CreatureFamilyEditor({ resource, sourceId }: CreatureFamilyEditorProps) {
    const { lang } = useResourceEditorLang();

    return (
      <ResourceEditor resource={resource}>
        <HabitatsField defaultValue={resource.habitats} />
        <PlaneIdsField defaultValue={resource.plane_ids} sourceId={sourceId} />
        <TreasuresField defaultValue={resource.treasures} />
        <ResourceEditor.Description resource={resource} />
        <LairEffectsField defaultValue={resource.lair_effects[lang] ?? ""} />
      </ResourceEditor>
    );
  };
}
