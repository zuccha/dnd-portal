import type { CharacterSheet } from "./character-sheet.ts";

//------------------------------------------------------------------------------
// Hit Points
//------------------------------------------------------------------------------

export type HitPoints = CharacterSheet["hit_points"];

//------------------------------------------------------------------------------
// Adjust Hit Points
//------------------------------------------------------------------------------

export function adjustHitPoints(
  { current, temporary }: HitPoints,
  delta: number,
  maximum: number,
): HitPoints {
  if (delta >= 0) return { current: Math.min(current + delta, maximum), temporary };

  const absorbed = Math.min(temporary, -delta);
  return {
    current: Math.max(0, current + delta + absorbed),
    temporary: temporary - absorbed,
  };
}
