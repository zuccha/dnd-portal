import { booleanReader, numberReader, FormulaError, type Expression } from "./expression";

//------------------------------------------------------------------------------
// Numeric Functions
//------------------------------------------------------------------------------

const numericFunctions: Record<
  string,
  { arity: number | "variadic"; run: (...args: number[]) => number }
> = {
  abs: { arity: 1, run: Math.abs },
  ceil: { arity: 1, run: Math.ceil },
  floor: { arity: 1, run: Math.floor },
  max: { arity: "variadic", run: Math.max },
  min: { arity: "variadic", run: Math.min },
};
//------------------------------------------------------------------------------
// Function Call
//------------------------------------------------------------------------------

export function call(name: string, args: Expression[], position: number): Expression {
  if (name === "if") {
    const [condition, yes, no] = args;
    if (args.length !== 3 || !condition || !yes || !no || yes.type !== no.type)
      throw new FormulaError(
        "Expected if(condition, value, value) with matching branches",
        position,
      );
    const test = booleanReader(condition, position);
    if (yes.type === "number" && no.type === "number")
      return { evaluate: (v) => (test(v) ? yes.evaluate(v) : no.evaluate(v)), type: "number" };
    const a = booleanReader(yes, position);
    const b = booleanReader(no, position);
    return { evaluate: (v) => (test(v) ? a(v) : b(v)), type: "boolean" };
  }
  const readers = args.map((arg) => numberReader(arg, position));

  if (!Object.hasOwn(numericFunctions, name))
    throw new FormulaError(`Unknown function ${name}`, position);
  const { arity, run } = numericFunctions[name]!;
  if (arity === "variadic" ? !args.length : args.length !== arity)
    throw new FormulaError(
      arity === "variadic" ? "Expected at least one argument" : "Expected one argument",
      position,
    );
  return { evaluate: (v) => run(...readers.map((read) => read(v))), type: "number" };
}
