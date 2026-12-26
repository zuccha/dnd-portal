import { chakra } from "@chakra-ui/react";
import { forwardRef } from "react";
import type { DieType } from "~/models/types/die-type";
import type { LucideIcon, LucideProps } from "lucide-react";

//------------------------------------------------------------------------------
// Numeric Hit Die Icon
//------------------------------------------------------------------------------

function createDieIcon(sides: number): LucideIcon {
  const icon = forwardRef<SVGSVGElement, LucideProps>(({ size = 24, ...props }, ref) => {
    return (
      <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" {...props}>
        <chakra.text
          dominantBaseline="central"
          fill="currentColor"
          fontSize="lg"
          fontWeight="bold"
          stroke="none"
          textAnchor="middle"
          x={12}
          y={12}
        >
          {sides}
        </chakra.text>
      </svg>
    );
  });
  icon.displayName = `Die${sides}Icon`;
  return icon;
}

//------------------------------------------------------------------------------
// Numeric Hit Die Icons
//------------------------------------------------------------------------------

export const dieFaceIcons = {
  d4: createDieIcon(4),
  d6: createDieIcon(6),
  d8: createDieIcon(8),
  d10: createDieIcon(10),
  d12: createDieIcon(12),
  d20: createDieIcon(20),
} satisfies Record<DieType, LucideIcon>;
