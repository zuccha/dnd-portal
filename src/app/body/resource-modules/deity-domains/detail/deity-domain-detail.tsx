import type { LocalizedDeityDomain } from "~/models/resources/deity-domains/localized-deity-domain";
import ResourceDetail, { type ResourceDetailAction } from "../../resource-detail";

//------------------------------------------------------------------------------
// Deity Domains Detail Props
//------------------------------------------------------------------------------

type DeityDomainDetailProps = {
  actions?: ResourceDetailAction[];
  resource: LocalizedDeityDomain | undefined;
};

//------------------------------------------------------------------------------
// Deity Domains Detail
//------------------------------------------------------------------------------

export default function DeityDomainDetail({ actions, resource }: DeityDomainDetailProps) {
  return <ResourceDetail actions={actions} resource={resource} />;
}
