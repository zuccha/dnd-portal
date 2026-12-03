import type { LocalizedAction } from "~/models/resources/actions/localized-action";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Actions Detail Props
//------------------------------------------------------------------------------

type ActionDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedAction | undefined;
};

//------------------------------------------------------------------------------
// Actions Detail
//------------------------------------------------------------------------------

export default function ActionDetail({ actions, resource }: ActionDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
