import type { LocalizedEra } from "~/models/resources/eras/localized-era";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";
import ResourceDetailField from "../../resource-detail-field";

//------------------------------------------------------------------------------
// Era Detail Props
//------------------------------------------------------------------------------

type EraDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedEra | undefined;
};

//------------------------------------------------------------------------------
// Era Detail
//------------------------------------------------------------------------------

export default function EraDetail({ actions, resource }: EraDetailProps) {
  return (
    <ResourceDetail actions={actions} resource={resource}>
      {resource && (
        <ResourceDetailField label={resource.number.label}>
          {resource.number.value}
        </ResourceDetailField>
      )}
    </ResourceDetail>
  );
}
