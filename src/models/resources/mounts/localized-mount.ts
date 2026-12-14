import { useMemo } from "react";
import z from "zod";
import { translate } from "~/i18n/i18n-string";
import { useFormatCp } from "~/measures/cost";
import { useFormatGrams } from "~/measures/weight";
import { nilUuid } from "~/utils/uuid";
import { creatureStore } from "../creatures/creature-store";
import {
  type ResourceLocalizationContext,
  localizeResource,
  localizedFieldSchema,
  localizedResourceLinkSchema,
  localizedResourceSchema,
  useResourceLocalizationContext,
} from "../localized-resource";
import { resourceNameI18nContext } from "../resource";
import { type Mount, mountSchema } from "./mount";

const useCreature = creatureStore.useResource;

//------------------------------------------------------------------------------
// Localized Mount
//------------------------------------------------------------------------------

export const localizedMountSchema = localizedResourceSchema(mountSchema, z.literal("mount")).extend(
  {
    cargo: localizedFieldSchema,
    cost: localizedFieldSchema,
    creature: localizedFieldSchema.extend({
      resource: localizedResourceLinkSchema(z.literal("creature")).nullable(),
    }),
  },
);

export type LocalizedMount = z.infer<typeof localizedMountSchema>;

//------------------------------------------------------------------------------
// Mount Localization Context
//------------------------------------------------------------------------------

type MountLocalizationContext = ResourceLocalizationContext & {
  creatureName: string | null;
  formatCost: ReturnType<typeof useFormatCp>;
  formatGrams: ReturnType<typeof useFormatGrams>;
};

//------------------------------------------------------------------------------
// Use Mount Localization Context
//------------------------------------------------------------------------------

export function useMountLocalizationContext(mount: Mount): MountLocalizationContext {
  const context = useResourceLocalizationContext(i18nContext);
  const creature = useCreature(mount.creature_id ?? nilUuid);
  const creatureName = creature
    ? translate(creature.name, context.lang) || context.t("name.missing")
    : null;
  const formatCost = useFormatCp();
  const formatGrams = useFormatGrams();

  return useMemo(
    () => ({ ...context, creatureName, formatCost, formatGrams }),
    [context, creatureName, formatCost, formatGrams],
  );
}

//------------------------------------------------------------------------------
// Localize Mount
//------------------------------------------------------------------------------

export function localizeMount(mount: Mount, context: MountLocalizationContext): LocalizedMount {
  return {
    ...localizeResource(mount, context),
    descriptor: context.t("descriptor"),

    cargo: {
      label: context.t("cargo"),
      value: context.formatGrams(mount.cargo),
    },
    cost: {
      label: context.t("cost"),
      value: context.formatCost(mount.cost),
    },
    creature: {
      label: context.t("creature"),
      resource:
        mount.creature_id && context.creatureName
          ? { id: mount.creature_id, kind: "creature", name: context.creatureName }
          : null,
      value: context.creatureName ?? "",
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  ...resourceNameI18nContext,
  cargo: { en: "Cargo Capacity", it: "Capacità di Carico" },
  cost: { en: "Cost", it: "Costo" },
  creature: { en: "Creature", it: "Creatura" },
  descriptor: { en: "Mount", it: "Cavalcatura" },
};
