import type { LocalizedActionOption } from "~/models/resources/action-options/localized-action-option";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";
import ResourceDetailLinks from "../../resource-detail-links";

//------------------------------------------------------------------------------
// Action Options Detail Props
//------------------------------------------------------------------------------

type ActionOptionDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedActionOption | undefined;
};

//------------------------------------------------------------------------------
// Action Options Detail
//------------------------------------------------------------------------------

export default function ActionOptionDetail({ actions, resource }: ActionOptionDetailProps) {
  return (
    <ResourceDetail actions={actions} resource={resource}>
      {resource?.action.resource && (
        <ResourceDetailField label={resource.action.label}>
          <ResourceDetailLinks resources={[resource.action.resource]} />
        </ResourceDetailField>
      )}
    </ResourceDetail>
  );
}
