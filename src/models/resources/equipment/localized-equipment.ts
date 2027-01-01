import { useMemo } from "react";
import z, { ZodType } from "zod";
import type { I18nLangContext } from "~/i18n/i18n-lang";
import { useFormatCp } from "~/measures/cost";
import { useFormatGrams } from "~/measures/weight";
import { italic } from "~/ui/rich-text-page";
import { formatNumber } from "~/utils/number";
import { useTranslateEquipmentRarity } from "../../types/equipment-rarity";
import { describeBenefits } from "../describe-benefits";
import {
  type ResourceLocalizationContext,
  formatDescription,
  localizedFieldSchema,
  localizeResource,
  localizedResourceSchema,
  useResourceLocalizationContext,
  localizeResourceText,
} from "../localized-resource";
import { type Equipment } from "./equipment";
import type { RelatedResourceEntries } from "../../catalogue/resource-relations";

//------------------------------------------------------------------------------
// Localized Equipment
//------------------------------------------------------------------------------

export const localizedEquipmentSchema = <E extends Equipment>(
  equipmentSchema: ZodType<E>,
  kindSchema: ZodType<E["kind"]>,
) =>
  localizedResourceSchema(equipmentSchema, kindSchema).extend({
    attunement: localizedFieldSchema,
    container: z
      .object({
        capacity: localizedFieldSchema,
        weight_multiplier: localizedFieldSchema,
      })
      .nullable()
      .default(null),
    cost: localizedFieldSchema,
    is_magic: z.boolean(),
    magic_status: localizedFieldSchema,
    rarity: localizedFieldSchema,
    weight: localizedFieldSchema,
  });

export type LocalizedEquipment<E extends Equipment> = z.infer<
  ReturnType<typeof localizedEquipmentSchema<E>>
>;

//------------------------------------------------------------------------------
// Equipment Localization Context
//------------------------------------------------------------------------------

export type EquipmentLocalizationContext = ResourceLocalizationContext & {
  benefitText?: string;
  formatCost: ReturnType<typeof useFormatCp>;
  formatWeight: ReturnType<typeof useFormatGrams>;
  translateRarity: (value: Equipment["rarity"]) => string;
};

//------------------------------------------------------------------------------
// Use Equipment Localization Context
//------------------------------------------------------------------------------

export function useEquipmentLocalizationContext(
  _equipment: Equipment,
  _related: RelatedResourceEntries<Equipment["kind"]>,
  context: I18nLangContext = i18nContext,
): EquipmentLocalizationContext {
  const mergedContext = useMemo(() => ({ ...i18nContext, ...context }), [context]);
  const resourceContext = useResourceLocalizationContext(mergedContext);
  const formatWeight = useFormatGrams();
  const formatCost = useFormatCp();
  const translateRarity = useTranslateEquipmentRarity(resourceContext.lang);

  return useMemo(
    () => ({
      ...resourceContext,
      formatCost,
      formatWeight,
      translateRarity,
    }),
    [formatCost, formatWeight, resourceContext, translateRarity],
  );
}

//------------------------------------------------------------------------------
// Localize Equipment
//------------------------------------------------------------------------------

export function localizeEquipment<E extends Equipment>(
  equipment: E,
  context: EquipmentLocalizationContext,
): LocalizedEquipment<E> {
  const rarity = context.translateRarity(equipment.rarity);
  const attunementNotes = localizeResourceText(equipment.attunement_notes, context);
  const attunementSlots = equipment.required_attunement_slots;
  const attunement =
    equipment.is_magic && attunementSlots > 0
      ? attunementNotes
        ? context.tpi(
            "attunement.with_notes",
            attunementSlots,
            `${attunementSlots}`,
            attunementNotes,
          )
        : context.tpi("attunement", attunementSlots, `${attunementSlots}`)
      : "";
  const localizedResource = localizeResource(equipment, context);
  const cost = equipment.cost === null ? "" : context.formatCost(equipment.cost);
  const attunementValue =
    attunementSlots <= 0
      ? context.t("no")
      : attunementSlots === 1
        ? context.t("yes")
        : context.ti("attunement.slots", `${attunementSlots}`);
  const weight = equipment.weight === null ? "" : context.formatWeight(equipment.weight);

  return {
    ...localizedResource,
    description: formatDescription(
      attunement,
      context.benefitText ??
        describeBenefits(
          localizedResource.description,
          equipment.benefits,
          equipment.choices,
          context,
        ),
    ),

    attunement: {
      label: context.t("attunement.label"),
      value: attunementValue,
    },
    container: equipment.container
      ? {
          capacity: {
            label: context.t("container.capacity"),
            value:
              typeof equipment.container.capacity === "number"
                ? context.formatWeight(equipment.container.capacity)
                : equipment.container.capacity === "unlimited"
                  ? "∞"
                  : "—",
          },
          weight_multiplier: {
            label: context.t("container.weight_multiplier"),
            value: `×${formatNumber(equipment.container.weight_multiplier, context.lang)}`,
          },
        }
      : null,
    cost: {
      label: context.t("cost"),
      value: cost,
    },
    is_magic: equipment.is_magic,
    magic_status: {
      label: context.t("magic"),
      value: context.t(equipment.is_magic ? "yes" : "no"),
    },
    rarity: {
      label: context.t("rarity"),
      value: rarity,
    },
    weight: {
      label: context.t("weight"),
      value: weight,
    },
  };
}

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "attunement.label": { en: "Attunement", it: "Sintonia" },
  "attunement.slots": { en: "<1> slots", it: "<1> slot" },
  "attunement.with_notes/*": {
    en: italic("Requires attunement <2> (<1> slots)."),
    it: italic("Richiede sintonia <2> (<1> slot)."),
  },
  "attunement.with_notes/1": {
    en: italic("Requires attunement <2>."),
    it: italic("Richiede sintonia <2>."),
  },
  "attunement/*": {
    en: italic("Requires attunement (<1> slots)."),
    it: italic("Richiede sintonia (<1> slot)."),
  },
  "attunement/1": {
    en: italic("Requires attunement."),
    it: italic("Richiede sintonia."),
  },
  "container.capacity": { en: "Carrying Capacity", it: "Capacità di Carico" },
  "container.weight_multiplier": { en: "Contents Weight", it: "Peso del Contenuto" },
  "cost": { en: "Cost", it: "Costo" },
  "magic": { en: "Magical", it: "Magico" },
  "no": { en: "No", it: "No" },
  "rarity": { en: "Rarity", it: "Rarità" },
  "weight": { en: "Weight", it: "Peso" },
  "yes": { en: "Yes", it: "Sì" },
};
