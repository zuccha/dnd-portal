import { useState } from "react";
import { useSortableList } from "~/ui/use-sortable-list";

//------------------------------------------------------------------------------
// Use Editor List
//------------------------------------------------------------------------------

export function useEditorList<T extends object>(value: T[], onChange: (value: T[]) => void) {
  const [active, setActive] = useState<T>();
  const items = value.map((item, index) => ({
    id: "id" in item ? String(item.id) : String(index),
  }));
  const sortable = useSortableList(items, (id, to) => {
    const from = items.findIndex((item) => item.id === id);
    const item = value[from];
    if (!item || from === to) return;
    const next = [...value];
    next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  });
  function add(item: T) {
    onChange([...value, item]);
    setActive(item);
  }
  function replace(index: number, item: T) {
    if (value[index] === active) setActive(item);
    onChange(value.map((v, i) => (i === index ? item : v)));
  }
  function entryProps(entry: T, index: number) {
    const id = items[index]!.id;
    return {
      onRemove: () => {
        if (active === entry) setActive(undefined);
        onChange(value.filter((_, i) => i !== index));
      },
      onToggle: () => setActive(active === entry ? undefined : entry),
      open: active === entry,
      showHandle: value.length > 1,
      sortable: sortable(id, index),
    };
  }
  return { add, entryProps, replace };
}
