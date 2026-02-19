// src/components/dnd/ChipSortableList.tsx
import { useState } from "react";
import type { ReactNode, DragEvent } from "react";

interface ChipSortableListProps<T> {
  items: T[];
  getId: (item: T) => string;
  onReorder: (items: T[]) => void;
  renderItem: (item: T) => ReactNode;
}

export default function ChipSortableList<T>({
  items,
  getId,
  onReorder,
  renderItem,
}: ChipSortableListProps<T>) {
  const [dragId, setDragId] = useState<string | null>(null);

  function handleDragStart(id: string) {
    setDragId(id);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault(); // дозволяємо drop
  }

  function handleDrop(targetId: string) {
    if (!dragId || dragId === targetId) return;

    const fromIndex = items.findIndex((item) => getId(item) === dragId);
    const toIndex = items.findIndex((item) => getId(item) === targetId);

    if (fromIndex === -1 || toIndex === -1) return;

    const updated = [...items];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);

    onReorder(updated);
    setDragId(null);
  }

  return (
    <>
      {items.map((item) => {
        const id = getId(item);
        return (
          <div
            key={id}
            draggable
            onDragStart={() => handleDragStart(id)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(id)}
          >
            {renderItem(item)}
          </div>
        );
      })}
    </>
  );
}
