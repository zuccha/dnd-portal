import {
  finite,
  FormulaError,
  type FormulaReferences,
  type CompiledFormula,
  type FormulaValue,
  type Expression,
} from "./formulas/expression";
import { call } from "./formulas/functions";
import { binary, unary } from "./formulas/operators";
import { parse, type Node } from "./formulas/parser";
import { tokenize } from "./formulas/tokenizer";

//------------------------------------------------------------------------------
// Formula API
//------------------------------------------------------------------------------

export { formulaDependencyOrder } from "./formulas/dependencies";
export { FormulaError, type FormulaReferences, type CompiledFormula, type FormulaValue };

//------------------------------------------------------------------------------
// Compile Formula
//------------------------------------------------------------------------------

export function compileFormula(source: string, allowed: FormulaReferences = {}): CompiledFormula {
  const references = new Set<string>();
  function compile(node: Node): Expression {
    const { position } = node;
    switch (node.kind) {
      case "number": {
        const value = finite(node.value, position);
        return { evaluate: () => value, type: "number" };
      }
      case "boolean":
        return { evaluate: () => node.value, type: "boolean" };
      case "unary":
        return unary(node.op, compile(node.operand), position);
      case "binary":
        return binary(node.op, compile(node.left), compile(node.right), position);
      case "call":
        return call(node.name, node.args.map(compile), position);
      case "reference":
        references.add(node.name);
        return reference(node.name, position, allowed);
    }
  }
  const result = compile(parse(tokenize(source)));
  return { ...result, references: [...references] };
}

//------------------------------------------------------------------------------
// Compile Reference
//------------------------------------------------------------------------------

function reference(name: string, start: number, allowed: FormulaReferences): Expression {
  const type = allowed[name];
  if (!Object.hasOwn(allowed, name) || !type)
    throw new FormulaError(`Unknown reference ${name}`, start);

  function read(values: Readonly<Record<string, FormulaValue>>) {
    const value = values[name];
    if (!Object.hasOwn(values, name) || value === undefined || typeof value !== type)
      throw new FormulaError(`Missing or invalid value for ${name}`, start);
    return value;
  }
  return type === "number"
    ? { evaluate: (v) => finite(Number(read(v)), start), type }
    : { evaluate: (v) => Boolean(read(v)), type };
}
