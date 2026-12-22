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

type Expression =
  | { evaluate: (values: Readonly<Record<string, FormulaValue>>) => number; type: "number" }
  | { evaluate: (values: Readonly<Record<string, FormulaValue>>) => boolean; type: "boolean" };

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
// Compile Formula
//------------------------------------------------------------------------------

// Only explicitly declared keys (e.g. @dex_mod, $self.base_armor_class) are accessible.
export function compileFormula(source: string, allowed: FormulaReferences = {}): CompiledFormula {
  const references = new Set<string>();
  const token = /(?:@|\$self\.)?[a-zA-Z_]\w*|\d+(?:\.\d+)?|&&|\|\||==|!=|<=|>=|[()+*/%,!<>-]/y;
  let position = 0;
  let current = "";
  let count = 0;

  function advance() {
    position = token.lastIndex;
    while (position < source.length && /\s/.test(source[position]!)) position++;
    token.lastIndex = position;
    if (position === source.length) {
      current = "";
      return;
    }
    if (++count > 512) throw new FormulaError("Formula too complex", position);
    const match = token.exec(source);
    if (!match) throw new FormulaError("Unexpected character", position);
    current = match[0];
  }

  function accept(value: string) {
    if (current !== value) return false;
    advance();
    return true;
  }

  function expect(value: string) {
    if (!accept(value)) throw new FormulaError(`Expected '${value}'`, position);
  }

  function primary(): Expression {
    const start = position;
    const name = current;
    if (!name) throw new FormulaError("Expected expression", start);
    advance();
    if (name === "(") {
      const inner = expression();
      expect(")");
      return inner;
    }
    if (name === "!" || name === "-" || name === "+") {
      const operand = primary();
      if (name === "!") {
        const read = booleanReader(operand, start);
        return { evaluate: (values) => !read(values), type: "boolean" };
      }
      const read = numberReader(operand, start);
      return {
        evaluate: (values) => (name === "-" ? -read(values) : read(values)),
        type: "number",
      };
    }
    if (/^\d/.test(name)) {
      const value = finite(Number(name), start);
      return { evaluate: () => value, type: "number" };
    }
    if (name === "true" || name === "false") {
      return { evaluate: () => name === "true", type: "boolean" };
    }
    if (name.startsWith("@") || name.startsWith("$")) {
      const type = allowed[name];
      if (!Object.hasOwn(allowed, name) || !type)
        throw new FormulaError(`Unknown reference ${name}`, start);
      references.add(name);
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
    if (!accept("(")) throw new FormulaError(`Unexpected token '${name}'`, start);
    const args: Expression[] = [];
    if (!accept(")")) {
      do {
        args.push(expression());
      } while (accept(","));
      expect(")");
    }
    return call(name, args, start);
  }

  // Precedence climbing: operators of equal precedence associate to the left.
  function expression(minimum = 1): Expression {
    let left = primary();
    while (Object.hasOwn(precedence, current)) {
      const priority = precedence[current]!;
      if (priority < minimum) break;
      const op = current;
      const start = position;
      advance();
      left = binary(op, left, expression(priority + 1), start);
    }
    return left;
  }

  advance();
  const result = expression();
  if (current) throw new FormulaError(`Unexpected token '${current}'`, position);
  return { ...result, references: [...references] };
}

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

//------------------------------------------------------------------------------
// Numeric Reader
//------------------------------------------------------------------------------

function numberReader(expression: Expression, position: number) {
  if (expression.type !== "number") throw new FormulaError("Expected number", position);
  return expression.evaluate;
}

//------------------------------------------------------------------------------
// Boolean Reader
//------------------------------------------------------------------------------

function booleanReader(expression: Expression, position: number) {
  if (expression.type !== "boolean") throw new FormulaError("Expected boolean", position);
  return expression.evaluate;
}

//------------------------------------------------------------------------------
// Finite Number
//------------------------------------------------------------------------------

function finite(value: number, position: number) {
  if (!Number.isFinite(value)) throw new FormulaError("Non-finite result", position);
  return value;
}

//------------------------------------------------------------------------------
// Binary Expression
//------------------------------------------------------------------------------

function binary(op: string, left: Expression, right: Expression, position: number): Expression {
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

//------------------------------------------------------------------------------
// Function Call
//------------------------------------------------------------------------------

function call(name: string, args: Expression[], position: number): Expression {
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
  if (name === "min" || name === "max") {
    if (!readers.length) throw new FormulaError("Expected at least one argument", position);
    return { evaluate: (v) => Math[name](...readers.map((read) => read(v))), type: "number" };
  }
  if (name !== "abs" && name !== "ceil" && name !== "floor")
    throw new FormulaError(`Unknown function ${name}`, position);
  const [read] = readers;
  if (!read || readers.length !== 1) throw new FormulaError("Expected one argument", position);
  return { evaluate: (v) => Math[name](read(v)), type: "number" };
}
