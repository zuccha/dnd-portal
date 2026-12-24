import type { LocalizedDamageType } from "~/models/resources/damage-types/localized-damage-type";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Damage Type Detail Props
//------------------------------------------------------------------------------

type DamageTypeDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedDamageType | undefined;
};

//------------------------------------------------------------------------------
// Damage Type Detail
//------------------------------------------------------------------------------

export default function DamageTypeDetail({ actions, resource }: DamageTypeDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
