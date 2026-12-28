import { useState } from "react";
import { useSortableList } from "~/ui/use-sortable-list";

//------------------------------------------------------------------------------
// Use Editor List
//------------------------------------------------------------------------------

export function useEditorList<T extends { id: string }>(
  value: T[],
  onChange: (value: T[]) => void,
) {
  const [active, setActive] = useState<string>();
  const sortable = useSortableList(value, (id, to) => {
    const from = value.findIndex((item) => item.id === id);
    const item = value[from];
    if (!item || from === to) return;
    const next = [...value];
    next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  });
  function add(item: T) {
    onChange([...value, item]);
    setActive(item.id);
  }
  function replace(index: number, item: T) {
    onChange(value.map((v, i) => (i === index ? item : v)));
  }
  function entryProps({ id }: T, index: number) {
    return {
      onRemove: () => onChange(value.filter((item) => item.id !== id)),
      onToggle: () => setActive(active === id ? undefined : id),
      open: active === id,
      showHandle: value.length > 1,
      sortable: sortable(id, index),
    };
  }
  return { add, entryProps, replace };
}
