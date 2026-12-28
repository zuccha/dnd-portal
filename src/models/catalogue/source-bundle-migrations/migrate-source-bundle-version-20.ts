//------------------------------------------------------------------------------
// Combine Species Choices and Benefits
//------------------------------------------------------------------------------

export function migrateSourceBundleVersion20(bundle: Record<string, unknown>) {
  const resources = bundle["resources"];
  if (
    !resources ||
    typeof resources !== "object" ||
    !("species" in resources) ||
    !Array.isArray(resources.species)
  )
    return { ...bundle, bundle_version: 21 };
  const species = resources.species.map(({ choices = [], benefits = [], ...rest }) => ({
    ...rest,
    benefits: [
      ...choices.map((value: unknown) => ({ type: "choice", value })),
      ...benefits.map((value: unknown) => ({ type: "benefit", value })),
    ],
  }));
  return { ...bundle, bundle_version: 21, resources: { ...resources, species } };
}
