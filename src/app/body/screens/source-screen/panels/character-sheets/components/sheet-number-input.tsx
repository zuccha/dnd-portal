import { Input, type InputProps } from "@chakra-ui/react";
import { useEffect, useState } from "react";

//------------------------------------------------------------------------------
// Sheet Number Input Props
//------------------------------------------------------------------------------

type SheetNumberInputProps = {
  color?: InputProps["color"];
  disabled?: boolean;
  fontWeight?: InputProps["fontWeight"];
  label: string;
  max?: number;
  onValueChange?: (value: number) => void;
  readOnly?: boolean;
  size?: "sm" | "lg";
  value: number;
  w?: InputProps["w"];
};

//------------------------------------------------------------------------------
// Sheet Number Input
//------------------------------------------------------------------------------

export default function SheetNumberInput({
  color,
  disabled,
  fontWeight,
  label,
  max,
  onValueChange = () => {},
  readOnly = false,
  size = "lg",
  value,
  w,
}: SheetNumberInputProps) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(String(value));
  }, [focused, value]);

  function normalize() {
    const normalized = text === "" ? 0 : Number(text);
    const bounded = Math.max(0, max === undefined ? normalized : Math.min(normalized, max));
    setText(String(bounded));
    onValueChange(bounded);
    setFocused(false);
  }

  function changeBy(delta: number) {
    const next = Math.max(0, Number(text || "0") + delta);
    setText(String(next));
    onValueChange(next);
  }

  return (
    <Input
      aria-label={label}
      caretColor="fg"
      color={color ?? "fg"}
      disabled={disabled}
      fontSize={size === "sm" ? "sm" : "4xl"}
      fontWeight={fontWeight ?? (size === "sm" ? "normal" : "semibold")}
      h={size === "sm" ? 4 : 10}
      inputMode="numeric"
      lineHeight={1}
      minW={0}
      onBlur={normalize}
      onChange={({ currentTarget }) => {
        const nextText = currentTarget.value;
        if (/^\d*$/.test(nextText) && Number.isSafeInteger(Number(nextText))) setText(nextText);
      }}
      onFocus={(event) => {
        setFocused(true);
        event.currentTarget.select();
      }}
      onKeyDown={(event) => {
        if (readOnly) return;
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        changeBy(event.key === "ArrowUp" ? 1 : -1);
      }}
      p={0}
      readOnly={readOnly}
      pointerEvents={readOnly ? "none" : undefined}
      tabIndex={readOnly ? -1 : undefined}
      rounded="sm"
      textAlign="center"
      unstyled
      value={text}
      w={w ?? `${Math.max(text.length, 1)}ch`}
      _focus={{ bg: "bg.muted" }}
      _hover={{ bg: "bg.muted" }}
    />
  );
}
