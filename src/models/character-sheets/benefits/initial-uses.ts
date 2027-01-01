import { compileRechargeAmount } from "../formula";

//------------------------------------------------------------------------------
// Initial Equipment Uses
//------------------------------------------------------------------------------

export function initialUses(source?: string) {
  if (!source || !/^\s*[1-9]\d*d[1-9]\d*(?:\s*[+-]\s*\d+)?\s*$/.test(source)) return;
  try {
    const evaluate = (rollDie?: (sides: number) => number) =>
      Number(compileRechargeAmount(source, {}, rollDie).evaluate({}));
    const minimum = evaluate(() => 1);
    const maximum = evaluate((sides) => sides);
    if (minimum < 1 || !Number.isSafeInteger(maximum)) return;
    return { maximum, minimum, roll: () => evaluate(), source };
  } catch {
    return;
  }
}
