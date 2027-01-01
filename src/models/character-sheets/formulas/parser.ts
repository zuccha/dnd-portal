import { distanceToCm, distanceUnitSchema } from "~/measures/distance";
import { weightToGrams, weightUnitSchema } from "~/measures/weight";
import { FormulaError } from "./expression";
import type { Token } from "./tokenizer";

//------------------------------------------------------------------------------
// Syntax Tree
//------------------------------------------------------------------------------

export type Node = { position: number } & (
  | { kind: "number"; value: number }
  | { kind: "dice"; count: number; sides: number }
  | { kind: "boolean"; value: boolean }
  | { kind: "reference"; name: string }
  | { kind: "unary"; op: string; operand: Node }
  | { kind: "binary"; op: string; left: Node; right: Node }
  | { kind: "call"; name: string; args: Node[] }
);
//------------------------------------------------------------------------------
// Binary Operators
//------------------------------------------------------------------------------

const precedence: Record<string, number> = {
  "!=": 3,
  "%": 6,
  "&&": 2,
  "*": 6,
  "+": 5,
  "-": 5,
  "/": 6,
  "<": 4,
  "<=": 4,
  "==": 3,
  ">": 4,
  ">=": 4,
  "||": 1,
};

//------------------------------------------------------------------------------
// Parse Formula
//------------------------------------------------------------------------------

export function parse(tokens: Token[]): Node {
  let index = 0;
  function peek() {
    return tokens[index]!;
  }
  function accept(text: string) {
    if (peek().text !== text) return false;
    index++;
    return true;
  }
  function expect(text: string) {
    if (!accept(text)) throw new FormulaError(`Expected '${text}'`, peek().position);
  }
  function primary(): Node {
    const { position, text: name } = peek();
    if (!name) throw new FormulaError("Expected expression", position);
    index++;
    if (name === "(") {
      const inner = expression();
      expect(")");
      return inner;
    }
    if (["!", "-", "+"].includes(name))
      return { kind: "unary", op: name, operand: primary(), position };
    if (/^\d/.test(name)) {
      const die = /^d([1-9]\d*)$/.exec(peek().text);
      if (die && peek().position === position + name.length && /^[1-9]\d*$/.test(name)) {
        index++;
        return { count: Number(name), kind: "dice", position, sides: Number(die[1]) };
      }
      const measurement = readMeasurement(tokens[index - 1]!, peek());
      if (measurement) index++;
      return { kind: "number", position, value: measurement?.value ?? Number(name) };
    }
    if (name === "true" || name === "false")
      return { kind: "boolean", position, value: name === "true" };
    if (
      name.startsWith("remaining(") ||
      name.startsWith("#") ||
      name.startsWith("@") ||
      name.startsWith("$")
    )
      return { kind: "reference", name, position };
    if (!accept("(")) throw new FormulaError(`Unexpected token '${name}'`, position);
    const args: Node[] = [];
    if (!accept(")")) {
      do {
        args.push(expression());
      } while (accept(","));
      expect(")");
    }
    return { args, kind: "call", name, position };
  }
  // Equal precedence associates to the left.
  function expression(minimum = 1): Node {
    let left = primary();
    while (Object.hasOwn(precedence, peek().text)) {
      const { position, text: op } = peek();
      const priority = precedence[op]!;
      if (priority < minimum) break;
      index++;
      left = { kind: "binary", left, op, position, right: expression(priority + 1) };
    }
    return left;
  }
  const result = expression();
  if (peek().text) throw new FormulaError(`Unexpected token '${peek().text}'`, peek().position);
  return result;
}

//------------------------------------------------------------------------------
// Measurement Literal
//------------------------------------------------------------------------------

export function readMeasurement(number: Token, { position, text }: Token) {
  if (
    position !== number.position + number.text.length ||
    !/^\d/.test(number.text) ||
    !/^[a-zA-Z]/.test(text)
  )
    return;
  const value = Number(number.text);
  const distance = distanceUnitSchema.safeParse(text);
  if (distance.success)
    return { measure: "distance" as const, value: distanceToCm({ unit: distance.data, value }) };
  const weight = weightUnitSchema.safeParse(text);
  if (weight.success)
    return { measure: "weight" as const, value: weightToGrams({ unit: weight.data, value }) };
  throw new FormulaError(`Unknown unit '${text}'`, position);
}
