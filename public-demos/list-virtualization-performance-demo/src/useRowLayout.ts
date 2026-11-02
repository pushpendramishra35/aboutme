export type ItemLayout = { length: number; offset: number; index: number };

/**
 * Derives FlatList's getItemLayout from a fixed row height, so the list can
 * compute scroll offsets instead of measuring every row on mount.
 */
export function useRowLayout(rowHeight: number) {
  return (_data: unknown, index: number): ItemLayout => ({
    length: rowHeight,
    offset: rowHeight * index,
    index,
  });
}
