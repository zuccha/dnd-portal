import { Center } from "@chakra-ui/react";
import SheetBox from "../../components/sheet-box";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Personal Detail Box Props
//------------------------------------------------------------------------------

type PersonalDetailBoxProps = {
  label: string;
  value: ReactNode;
};

//------------------------------------------------------------------------------
// Personal Detail Box
//------------------------------------------------------------------------------

export default function PersonalDetailBox({ label, value }: PersonalDetailBoxProps) {
  return (
    <SheetBox title={label} minW={0}>
      <Center flex={1} fontWeight="semibold" minH={12} p={2} textAlign="center">
        {value ?? "—"}
      </Center>
    </SheetBox>
  );
}
