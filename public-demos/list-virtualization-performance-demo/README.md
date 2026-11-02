# List Virtualization Performance Demo

Illustrative reference for the tuning behind the [list virtualization case study](../../case-studies/list-virtualization-performance.html)
and its [interactive demo](../../demos/list-virtualization-performance.html).

## What This Demo Shows

- Why a fixed `getItemLayout` removes layout-measurement cost on long `FlatList` screens
- How `windowSize`, `initialNumToRender` and `maxToRenderPerBatch` trade memory for scroll smoothness
- A minimal `React.memo` row so re-renders don't cascade into every mounted item on scroll

## Included Sample Files

- `src/FeedList.tsx` &mdash; a tuned `FlatList` configuration for a long, fixed-height feed
- `src/FeedRow.tsx` &mdash; a memoized row component with a stable equality check
- `src/useRowLayout.ts` &mdash; a small helper that derives `getItemLayout` from a fixed row height

## Design Rules

- Give the list exact layout information whenever row height is fixed or computable; don't make it measure.
- Memoize rows and use stable keys so scrolling doesn't re-render content that hasn't changed.
- Size `windowSize` / `initialNumToRender` for the real viewport and real dataset size, not the library defaults.
- Reach for a recycling list (e.g. FlashList) only after profiling shows the above isn't enough &mdash; it's an
  escalation, not the first move.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the virtualization tuning approach,
not a specific client's production code or confidential implementation.
