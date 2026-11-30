import { useCallback, useRef, useState } from "react";
import type { ReorderItem } from "./types";

interface UseDragReorderOptions {
  items: ReorderItem[];
  rowHeight: number;
  onReordered?: (next: ReorderItem[]) => void;
  onCancelled?: () => void;
}

/**
 * Reorder state kept intentionally dumb: during a drag only `previewSlot`
 * changes (a pure visual offset consumed by each row's animated style).
 * `items` itself — the real order — is only mutated once, inside `endDrag`,
 * which is what makes an abandoned drag a true no-op instead of a rollback.
 */
export function useDragReorder({ items, rowHeight, onReordered, onCancelled }: UseDragReorderOptions) {
  const [order, setOrder] = useState(items);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [previewSlot, setPreviewSlot] = useState(0);
  const snapshotRef = useRef<ReorderItem[] | null>(null);

  const beginDrag = useCallback(
    (index: number) => {
      snapshotRef.current = order;
      setDragIndex(index);
      setPreviewSlot(0);
    },
    [order]
  );

  const updateDrag = useCallback(
    (deltaY: number) => {
      if (dragIndex === null) return;
      const rawSlot = Math.round(deltaY / rowHeight);
      const minSlot = -dragIndex;
      const maxSlot = order.length - 1 - dragIndex;
      setPreviewSlot(Math.max(minSlot, Math.min(maxSlot, rawSlot)));
    },
    [dragIndex, rowHeight, order.length]
  );

  /** Visual offset (in rows) a given row should shift while a drag is active. */
  const offsetFor = useCallback(
    (index: number) => {
      if (dragIndex === null || index === dragIndex) return 0;
      if (previewSlot > 0 && index > dragIndex && index <= dragIndex + previewSlot) return -1;
      if (previewSlot < 0 && index < dragIndex && index >= dragIndex + previewSlot) return 1;
      return 0;
    },
    [dragIndex, previewSlot]
  );

  const endDrag = useCallback(() => {
    if (dragIndex === null) return;
    const targetIndex = dragIndex + previewSlot;
    if (targetIndex !== dragIndex) {
      const next = order.slice();
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      setOrder(next);
      onReordered?.(next);
    }
    setDragIndex(null);
    setPreviewSlot(0);
  }, [dragIndex, previewSlot, order, onReordered]);

  const cancelDrag = useCallback(() => {
    if (snapshotRef.current) setOrder(snapshotRef.current);
    setDragIndex(null);
    setPreviewSlot(0);
    onCancelled?.();
  }, [onCancelled]);

  return { order, dragIndex, beginDrag, updateDrag, endDrag, cancelDrag, offsetFor };
}
