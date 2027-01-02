//------------------------------------------------------------------------------
// Format Damage
//------------------------------------------------------------------------------

export function formatDamage(value: number | undefined, dice: string) {
  if (value === undefined) return "—";
  if (!dice) return String(Math.max(0, value));
  const base = dice.replace(/^\+ /, "");
  return value ? `${base} ${value < 0 ? "-" : "+"} ${Math.abs(value)}` : base;
}
