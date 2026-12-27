import type { CompiledFormula } from "./expression";
//------------------------------------------------------------------------------
// Formula Dependency Order
//------------------------------------------------------------------------------

// References without a formula are inputs. Check both branches even when one is inactive.
export function formulaDependencyOrder(
  formulas: Readonly<Record<string, Pick<CompiledFormula, "references">>>,
) {
  const ordered: string[] = [];
  const visited = new Set<string>();
  const path = new Set<string>();

  function visit(key: string) {
    if (visited.has(key) || !Object.hasOwn(formulas, key)) return;
    if (path.has(key)) {
      const chain = [...path, key];
      throw new Error(`Circular dependency: ${chain.slice(chain.indexOf(key)).join(" -> ")}`);
    }
    path.add(key);
    for (const reference of formulas[key]!.references) visit(reference);
    path.delete(key);
    visited.add(key);
    ordered.push(key);
  }

  for (const key of Object.keys(formulas)) visit(key);
  return ordered;
}
