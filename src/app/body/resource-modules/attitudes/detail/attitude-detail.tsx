import type { LocalizedAttitude } from "~/models/resources/attitudes/localized-attitude";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Attitudes Detail Props
//------------------------------------------------------------------------------

type AttitudeDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedAttitude | undefined;
};

//------------------------------------------------------------------------------
// Attitudes Detail
//------------------------------------------------------------------------------

export default function AttitudeDetail({ actions, resource }: AttitudeDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
