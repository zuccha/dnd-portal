import { createIcon } from "@chakra-ui/react";

//------------------------------------------------------------------------------
// Vulnerability Icon
//------------------------------------------------------------------------------

export const VulnerabilityIcon = createIcon({
  displayName: "VulnerabilityIcon",
  path: (
    <g
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 2 L21 5 V12 C21 17.5 17 20.5 12 22.5 C7 20.5 3 17.5 3 12 V5 Z" />
      <path d="M12 2.5 L9.5 8 L14 11.5 L10.5 15.5 L13.5 18.5 L12 22" />
    </g>
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Resistance Icon
//------------------------------------------------------------------------------

export const ResistanceIcon = createIcon({
  displayName: "ResistanceIcon",
  path: (
    <g
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 2 L3 5 V12 C3 17.5 7 20.5 12 22.5 Z" fill="currentColor" />
      <path d="M12 2 L21 5 V12 C21 17.5 17 20.5 12 22.5 C7 20.5 3 17.5 3 12 V5 Z" />
    </g>
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Immunity Icon
//------------------------------------------------------------------------------

export const ImmunityIcon = createIcon({
  displayName: "ImmunityIcon",
  path: (
    <path
      fill="currentColor"
      fill-rule="evenodd"
      d="M11.68 1.05 L2.68 4.05 L2.33 4.26 L2.09 4.60 L2.00 5.00 L2.00 12.00 L2.02 12.77 L2.09 13.42 L2.19 14.11 L2.34 14.77 L2.56 15.48 L2.79 16.10 L3.34 17.20 L3.72 17.80 L4.49 18.81 L5.34 19.69 L5.86 20.15 L6.85 20.91 L7.95 21.64 L9.12 22.29 L10.35 22.88 L11.62 23.42 L12.00 23.50 L12.38 23.42 L13.00 23.17 L14.85 22.30 L16.05 21.64 L17.15 20.91 L18.18 20.12 L19.11 19.24 L19.95 18.26 L20.32 17.74 L20.66 17.20 L21.21 16.10 L21.46 15.41 L21.66 14.77 L21.79 14.17 L21.91 13.42 L21.98 12.71 L22.00 12.00 L22.00 5.00 L21.91 4.60 L21.67 4.26 L21.32 4.05 L12.32 1.05 L12.00 1.00 Z M10.15 16.35 L10.72 16.67 L11.37 16.64 L11.92 16.28 L17.42 9.78 L17.68 9.21 L17.63 8.59 L17.28 8.08 L16.71 7.82 L16.09 7.87 L15.58 8.22 L10.93 13.73 L8.85 11.65 L8.31 11.34 L7.69 11.34 L7.15 11.65 L6.84 12.19 L6.84 12.81 L7.15 13.35 Z"
    />
  ),
  viewBox: "0 0 24 24",
});
