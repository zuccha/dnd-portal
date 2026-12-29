import assert from "node:assert/strict";
import test from "node:test";
import {
  compileFormula,
  FormulaError,
  formulaDependencyOrder,
} from "../src/models/character-sheets/formula.ts";

test("evaluates numeric expressions with precedence and left associativity", () => {
  for (const [source, expected] of [
    ["10 - 3 - 2", 5],
    ["12 / 2 * 3", 18],
    ["-2 + 3 * (4 + 1.5)", 14.5],
    ["max(1, abs(-3), +2) % 2", 1],
    ["ceil(5 / 4) + 1", 3],
    ["floor((9 - 10) / 2)", -1],
  ] as const)
    assert.equal(compileFormula(source).evaluate({}), expected);
});

test("reuses a compiled formula with different sheet and resource values", () => {
  const ac = compileFormula("$self.base_armor_class + min(@dex_mod, 2)", {
    "$self.base_armor_class": "number",
    "@dex_mod": "number",
  });
  assert.equal(ac.type, "number");
  assert.deepEqual(ac.references, ["$self.base_armor_class", "@dex_mod"]);
  assert.equal(ac.evaluate({ "$self.base_armor_class": 14, "@dex_mod": 4 }), 16);
  assert.equal(ac.evaluate({ "$self.base_armor_class": 12, "@dex_mod": -1 }), 11);
});

test("checks conditions and only evaluates active branches", () => {
  const condition = compileFormula("!@armor && !@shield || @level >= 10", {
    "@armor": "boolean",
    "@level": "number",
    "@shield": "boolean",
  });
  assert.equal(condition.type, "boolean");
  assert.equal(condition.evaluate({ "@armor": false, "@shield": false }), true);
  assert.equal(condition.evaluate({ "@armor": true, "@level": 9 }), false);
  assert.equal(compileFormula("if(3 > 2 && 2 != 1, 5, 1 / 0)").evaluate({}), 5);
  assert.equal(compileFormula("if(false, true, 2 <= 3 && 1 < 2)").evaluate({}), true);
});

test("rejects malformed input, arbitrary property access and type errors", () => {
  for (const source of [
    "",
    "1 2",
    "1 +",
    "(2",
    "1.2.3",
    "@missing",
    "$self.constructor",
    "$self.a.b",
    "Math.floor(2)",
    "eval(1)",
    "true + 1",
    "!1",
    "1 == true",
    "if(true, 1, false)",
    "if(true, 1, @missing)",
    "abs(1,2)",
    "min()",
    "1+".repeat(300) + "1",
  ])
    assert.throws(() => compileFormula(source, { "$self.a": "number" }), FormulaError, source);
  assert.throws(() => compileFormula("10 + @invalid"), { position: 5 });
});

test("rejects missing, mistyped and non-finite values", () => {
  const formula = compileFormula("10 / @n", { "@n": "number" });
  assert.throws(() => formula.evaluate({}), FormulaError);
  for (const value of [true, 0, Infinity, NaN])
    assert.throws(() => formula.evaluate({ "@n": value }), FormulaError);
});

test("orders dependencies and reports the cycle path", () => {
  const refs = { "@ac": "number", "@dex": "number", "@mod": "number" } as const;
  const formulas = {
    "@ac": compileFormula("10 + @mod", refs),
    "@mod": compileFormula("floor((@dex - 10) / 2)", refs),
  };
  assert.deepEqual(formulaDependencyOrder(formulas), ["@mod", "@ac"]);
  assert.throws(
    () => formulaDependencyOrder({ ...formulas, "@dex": compileFormula("@ac", refs) }),
    /@ac -> @mod -> @dex -> @ac/,
  );
});

test("converts measurement literals to sheet units before arithmetic", () => {
  for (const [source, expected] of [
    ["9m == 30ft && 30ft == 900cm", true],
    ["5kg == 10lb && 10lb == 5000g", true],
    ["max(1.5m, 5ft) * 2 + 20", 320],
    ["-2.5lb", -1250],
    ["1km + 1mi + 1sq", 250150],
    ["1ton", 1000000],
  ] as const)
    assert.equal(compileFormula(source).evaluate({}), expected);
  assert.equal(
    compileFormula("@speed + 5ft", { "@speed": "number" }).evaluate({ "@speed": 900 }),
    1050,
  );
  for (const source of ["1yd", "1m2", "1m kg", "1e3", "1KG", "1d4"])
    assert.throws(() => compileFormula(source), FormulaError);
});
