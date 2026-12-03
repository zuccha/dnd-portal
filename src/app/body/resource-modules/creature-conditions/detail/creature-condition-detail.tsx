import type { LocalizedCreatureCondition } from "~/models/resources/creature-conditions/localized-creature-condition";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Creature Condition Detail Props
//------------------------------------------------------------------------------

type CreatureConditionDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedCreatureCondition | undefined;
};

//------------------------------------------------------------------------------
// Creature Condition Detail
//------------------------------------------------------------------------------

export default function CreatureConditionDetail({
  actions,
  resource,
}: CreatureConditionDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
