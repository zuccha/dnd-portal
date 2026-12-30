import { useState, type ComponentProps } from "react";
import type { SortableListHandleProps } from "~/ui/sortable-list-handle";
import type { chakra } from "@chakra-ui/react";

//------------------------------------------------------------------------------
// Inventory Drag
//------------------------------------------------------------------------------

export function useInventoryDrag(
  destinations: (id: string) => Map<string | null, string[]>,
  move: (id: string, target: string | null, single?: boolean) => void,
  open: (id: string) => void,
) {
  const [drag, setDrag] = useState<{
    id: string;
    single: boolean;
    targets: Map<string | null, string[]>;
  }>();
  const [hover, setHover] = useState<string>();
  function end() {
    setDrag(undefined);
    setHover(undefined);
  }
  function handle(id: string, label: string): SortableListHandleProps {
    return {
      draggable: true,
      label,
      onDragEnd: end,
      onDragStart: (event) => {
        event.dataTransfer.effectAllowed = "copyMove";
        event.dataTransfer.setData("text/plain", label);
        setDrag({ id, single: event.altKey, targets: destinations(id) });
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(id);
        }
      },
    };
  }
  function drop(target: string | null, key: string): ComponentProps<typeof chakra.tr> | undefined {
    if (!drag?.targets.has(target)) return;
    return {
      bg: hover === key ? { base: "green.100", _dark: "green.900" } : "bg.muted",
      onDragLeave: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHover(undefined);
      },
      onDragOver: (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = event.altKey ? "copy" : "move";
        setHover(key);
      },
      onDrop: (event) => {
        event.preventDefault();
        end();
        move(drag.id, target, drag.single || event.altKey);
      },
    };
  }
  return { drop, handle };
}
