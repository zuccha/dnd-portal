import type { LocalizedWeaponMastery } from "~/models/resources/weapon-masteries/localized-weapon-mastery";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Weapon Mastery Detail Props
//------------------------------------------------------------------------------

type WeaponMasteryDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedWeaponMastery | undefined;
};

//------------------------------------------------------------------------------
// Weapon Mastery Detail
//------------------------------------------------------------------------------

export default function WeaponMasteryDetail({ actions, resource }: WeaponMasteryDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
