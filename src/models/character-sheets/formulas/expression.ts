//------------------------------------------------------------------------------
// Formula Values
//------------------------------------------------------------------------------

export type FormulaValue = boolean | number;

//------------------------------------------------------------------------------
// Formula References
//------------------------------------------------------------------------------

export type FormulaReferences = Readonly<Record<string, "boolean" | "number">>;

//------------------------------------------------------------------------------
// Compiled Formula
//------------------------------------------------------------------------------

export type CompiledFormula = Expression & {
  references: readonly string[];
};

//------------------------------------------------------------------------------
// Formula Error
//------------------------------------------------------------------------------

export class FormulaError extends Error {
  readonly position: number;

  constructor(message: string, position: number) {
    super(`${message} at position ${position + 1}`);
    this.position = position;
  }
}

//------------------------------------------------------------------------------
// Expression
//------------------------------------------------------------------------------

export type Expression =
  | { evaluate: (values: Readonly<Record<string, FormulaValue>>) => number; type: "number" }
  | { evaluate: (values: Readonly<Record<string, FormulaValue>>) => boolean; type: "boolean" };

//------------------------------------------------------------------------------
// Numeric Reader
//------------------------------------------------------------------------------

export function numberReader(expression: Expression, position: number) {
  if (expression.type !== "number") throw new FormulaError("Expected number", position);
  return expression.evaluate;
}

//------------------------------------------------------------------------------
// Boolean Reader
//------------------------------------------------------------------------------

export function booleanReader(expression: Expression, position: number) {
  if (expression.type !== "boolean") throw new FormulaError("Expected boolean", position);
  return expression.evaluate;
}

//------------------------------------------------------------------------------
// Finite Number
//------------------------------------------------------------------------------

export function finite(value: number, position: number) {
  if (!Number.isFinite(value)) throw new FormulaError("Non-finite result", position);
  return value;
}
