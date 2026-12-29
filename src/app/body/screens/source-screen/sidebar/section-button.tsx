import { Box } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import Button, { type ButtonProps } from "~/ui/button";
import Icon, { type IconProps } from "~/ui/icon";
import IconButton from "~/ui/icon-button";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Section Button
//------------------------------------------------------------------------------

export type SectionButtonProps = {
  Icon?: IconProps["Icon"];
  active?: boolean;
  collapsed?: boolean;
  indent?: number;
  label: ReactNode;
  onClick: ButtonProps["onClick"];
  onToggleCollapse?: () => void;
  toggleLabel?: string;
};

export default function SectionButton({
  Icon: icon,
  active,
  collapsed,
  indent = 0,
  label,
  onClick,
  onToggleCollapse,
  toggleLabel,
}: SectionButtonProps) {
  return (
    <Box
      _hover={{ "& > button:first-of-type": { bgColor: "bg.muted", color: "fg" } }}
      position="relative"
      w="full"
    >
      <Button
        _hover={{ bgColor: "bg.muted", color: "fg" }}
        _icon={{ boxSize: 3 }}
        bgColor={active ? "bg.emphasized" : "transparent"}
        color={active ? "fg" : "fg.muted"}
        flex={1}
        gap={0}
        height="auto"
        justifyContent="flex-start"
        m={0}
        onClick={onClick}
        pl={4 + indent}
        pr={onToggleCollapse ? 10 : 3}
        py={1}
        size="sm"
        variant="ghost"
        w="full"
      >
        {icon && <Icon Icon={icon} boxSize={3} mr={2} />}
        {label}
      </Button>
      {onToggleCollapse && toggleLabel && (
        <Box
          boxSize={3.5}
          position="absolute"
          right={4}
          top="50%"
          transform="translateY(-50%)"
          zIndex={1}
        >
          <IconButton
            aria-label={toggleLabel}
            color="fg.muted"
            Icon={collapsed ? ChevronDownIcon : ChevronUpIcon}
            label={toggleLabel}
            _hover={{
              _dark: { bgColor: "gray.900" },
              bgColor: "gray.400",
              color: "fg",
            }}
            onClick={(event) => {
              event.stopPropagation();
              onToggleCollapse();
            }}
            h={5}
            left="50%"
            minH={5}
            minW={5}
            p={0}
            position="absolute"
            rounded="full"
            size="sm"
            top="50%"
            transform="translate(-50%, -50%)"
            variant="ghost"
            w={5}
          />
        </Box>
      )}
    </Box>
  );
}
