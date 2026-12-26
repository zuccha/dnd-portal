import { createIcon } from "@chakra-ui/react";

//------------------------------------------------------------------------------
// Death Save Heart Outline Icon
//------------------------------------------------------------------------------

export const DeathSaveHeartOutlineIcon = createIcon({
  displayName: "DeathSaveHeartOutlineIcon",
  path: (
    <path
      d="M 12.00 22.00 C 12.00 22.00 3.00 14.94 3.00 8.75 C 3.00 5.61 5.20 3.00 7.90 3.00 C 9.60 3.00 11.10 3.98 12.00 5.61 C 12.90 3.98 14.40 3.00 16.10 3.00 C 18.80 3.00 21.00 5.61 21.00 8.75 C 21.00 14.94 12.00 22.00 12.00 22.00 Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Death Save Heart Filled Icon
//------------------------------------------------------------------------------

export const DeathSaveHeartFilledIcon = createIcon({
  displayName: "DeathSaveHeartFilledIcon",
  path: (
    <path
      d="M 12.00 22.00 C 12.00 22.00 3.00 14.94 3.00 8.75 C 3.00 5.61 5.20 3.00 7.90 3.00 C 9.60 3.00 11.10 3.98 12.00 5.61 C 12.90 3.98 14.40 3.00 16.10 3.00 C 18.80 3.00 21.00 5.61 21.00 8.75 C 21.00 14.94 12.00 22.00 12.00 22.00 Z"
      fill="currentColor"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Death Save Skull Outline Icon
//------------------------------------------------------------------------------

export const DeathSaveSkullOutlineIcon = createIcon({
  displayName: "DeathSaveSkullOutlineIcon",
  path: (
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <path d="M12.5625 17 L12 16 L11.4375 17 Z" />
      <path d="M15.375 22 A1.125 1 0 0 0 16.5 21 V20 A2.25 2 0 0 0 18.255 16.75 A9 8 0 1 0 5.745 16.75 A2.25 2 0 0 0 7.5 20 V21 A1.125 1 0 0 0 8.625 22 Z" />
      <circle cx="15.375" cy="12" r="1" />
      <circle cx="8.625" cy="12" r="1" />
    </g>
  ),
  viewBox: "0 0 24 24",
});

//------------------------------------------------------------------------------
// Death Save Skull Filled Icon
//------------------------------------------------------------------------------

export const DeathSaveSkullFilledIcon = createIcon({
  displayName: "DeathSaveSkullFilledIcon",
  path: (
    <>
      <defs>
        <mask
          id="death-save-skull-filled-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect fill="white" height="24" width="24" />
          <path
            d="M12.5625 17 L12 16 L11.4375 17 Z"
            fill="black"
            stroke="black"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <circle cx="15.375" cy="12" fill="black" r="1" stroke="black" strokeWidth="2" />
          <circle cx="8.625" cy="12" fill="black" r="1" stroke="black" strokeWidth="2" />
        </mask>
      </defs>
      <path
        d="M15.375 22 A1.125 1 0 0 0 16.5 21 V20 A2.25 2 0 0 0 18.255 16.75 A9 8 0 1 0 5.745 16.75 A2.25 2 0 0 0 7.5 20 V21 A1.125 1 0 0 0 8.625 22 Z"
        fill="currentColor"
        mask="url(#death-save-skull-filled-mask)"
        stroke="none"
      />
      <g
        fill="none"
        mask="url(#death-save-skull-filled-mask)"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <path d="M12.5625 17 L12 16 L11.4375 17 Z" />
        <path d="M15.375 22 A1.125 1 0 0 0 16.5 21 V20 A2.25 2 0 0 0 18.255 16.75 A9 8 0 1 0 5.745 16.75 A2.25 2 0 0 0 7.5 20 V21 A1.125 1 0 0 0 8.625 22 Z" />
        <circle cx="15.375" cy="12" r="1" />
        <circle cx="8.625" cy="12" r="1" />
      </g>
    </>
  ),
  viewBox: "0 0 24 24",
});
