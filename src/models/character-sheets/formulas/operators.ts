import { finite, booleanReader, numberReader, FormulaError, type Expression } from "./expression";

//------------------------------------------------------------------------------
// Unary Expression
//------------------------------------------------------------------------------

export function unary(op: string, operand: Expression, position: number): Expression {
  if (op === "!") {
    const read = booleanReader(operand, position);
    return { evaluate: (values) => !read(values), type: "boolean" };
  }
  const read = numberReader(operand, position);
  return {
    evaluate: (values) => (op === "-" ? -read(values) : read(values)),
    type: "number",
  };
}

//------------------------------------------------------------------------------
// Binary Expression
//------------------------------------------------------------------------------

export function binary(
  op: string,
  left: Expression,
  right: Expression,
  position: number,
): Expression {
  if (op === "&&" || op === "||") {
    const a = booleanReader(left, position);
    const b = booleanReader(right, position);
    return { evaluate: (v) => (op === "&&" ? a(v) && b(v) : a(v) || b(v)), type: "boolean" };
  }
  if (op === "==" || op === "!=") {
    if (left.type !== right.type) throw new FormulaError("Incompatible types", position);
    return {
      evaluate: (v) => (left.evaluate(v) === right.evaluate(v)) === (op === "=="),
      type: "boolean",
    };
  }
  const a = numberReader(left, position);
  const b = numberReader(right, position);
  switch (op) {
    case "<":
      return { evaluate: (v) => a(v) < b(v), type: "boolean" };
    case "<=":
      return { evaluate: (v) => a(v) <= b(v), type: "boolean" };
    case ">":
      return { evaluate: (v) => a(v) > b(v), type: "boolean" };
    case ">=":
      return { evaluate: (v) => a(v) >= b(v), type: "boolean" };
    case "+":
      return { evaluate: (v) => finite(a(v) + b(v), position), type: "number" };
    case "-":
      return { evaluate: (v) => finite(a(v) - b(v), position), type: "number" };
    case "*":
      return { evaluate: (v) => finite(a(v) * b(v), position), type: "number" };
    case "/":
      return { evaluate: (v) => finite(a(v) / b(v), position), type: "number" };
    case "%":
      return { evaluate: (v) => finite(a(v) % b(v), position), type: "number" };
    default:
      throw new FormulaError("Unknown operator", position);
  }
}
