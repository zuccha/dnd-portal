import { SimpleGrid } from "@chakra-ui/react";
import { creatureStore } from "~/models/resources/creatures/creature-store";
import type { Mount } from "~/models/resources/mounts/mount";
import type { MountFormData } from "~/models/resources/mounts/mount-form";
import type { Form } from "~/utils/form";
import { createResourceEditor } from "../resource-editor";
import {
  createCostInputField,
  createSingleResourceField,
  createWeightInputField,
} from "../resource-editor-form";

//------------------------------------------------------------------------------
// Mount Editor Props
//------------------------------------------------------------------------------

type MountEditorProps = {
  resource: Mount;
  sourceId: string;
};

//------------------------------------------------------------------------------
// Create Mount Editor
//------------------------------------------------------------------------------

export function createMountEditor(form: Form<MountFormData>) {
  //----------------------------------------------------------------------------
  // Resource Editor
  //----------------------------------------------------------------------------

  const ResourceEditor = createResourceEditor(form);

  //----------------------------------------------------------------------------
  // Cargo Field
  //----------------------------------------------------------------------------

  const CargoField = createWeightInputField({
    i18nContext: { label: { en: "Cargo Capacity", it: "Capacità di Carico" } },
    useField: form.createUseField("cargo"),
  });

  //----------------------------------------------------------------------------
  // Cost Field
  //----------------------------------------------------------------------------

  const CostField = createCostInputField({
    i18nContext: { label: { en: "Cost", it: "Costo" } },
    useField: form.createUseField("cost"),
  });

  //----------------------------------------------------------------------------
  // Creature Field
  //----------------------------------------------------------------------------

  const CreatureField = createSingleResourceField({
    i18nContext: {
      label: { en: "Creature", it: "Creatura" },
      placeholder: { en: "Search creatures", it: "Cerca creature" },
    },
    useField: form.createUseField("creature_id"),
    useOptions: creatureStore.useResourceOptions,
  });

  //----------------------------------------------------------------------------
  // Mount Editor
  //----------------------------------------------------------------------------

  return function MountEditor({ resource, sourceId }: MountEditorProps) {
    return (
      <ResourceEditor resource={resource}>
        <SimpleGrid columns={{ base: 1, sm: 2 }} gap={4} w="full">
          <CostField defaultValue={resource.cost} />
          <CargoField defaultValue={resource.cargo} />
        </SimpleGrid>
        <CreatureField defaultValue={resource.creature_id} sourceId={sourceId} />
      </ResourceEditor>
    );
  };
}
