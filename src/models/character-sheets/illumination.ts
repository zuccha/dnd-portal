import { z } from "zod";

//------------------------------------------------------------------------------
// Illumination
//------------------------------------------------------------------------------

export const illuminationSchema = z.enum(["bright_light", "dim_light", "darkness"]).nullable();
export type Illumination = z.infer<typeof illuminationSchema>;

//------------------------------------------------------------------------------
// Illumination References
//------------------------------------------------------------------------------

export const illuminationReferences = {
  "@bright_light": "boolean",
  "@darkness": "boolean",
  "@dim_light": "boolean",
} as const;

//------------------------------------------------------------------------------
// Illumination Values
//------------------------------------------------------------------------------

export function illuminationValues(light: Illumination) {
  return {
    "@bright_light": light === null || light === "bright_light",
    "@darkness": light === null || light === "darkness",
    "@dim_light": light === null || light === "dim_light",
  };
}
