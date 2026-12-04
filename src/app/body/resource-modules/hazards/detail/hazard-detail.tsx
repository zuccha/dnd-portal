import type { LocalizedHazard } from "~/models/resources/hazards/localized-hazard";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Hazards Detail Props
//------------------------------------------------------------------------------

type HazardDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedHazard | undefined;
};

//------------------------------------------------------------------------------
// Hazards Detail
//------------------------------------------------------------------------------

export default function HazardDetail({ actions, resource }: HazardDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
