# Gesture-Driven Interactions Demo

Illustrative reference for the pattern behind the [gesture-driven interactions case study](../../case-studies/gesture-driven-interactions.html)
and its [interactive demo](../../demos/gesture-driven-interactions.html).

## What This Demo Shows

- Deciding a swipe-to-delete commit on **distance OR release velocity**, not distance alone, so a fast short flick behaves the way native swipe actions do
- Driving the active drag with Reanimated shared values and worklets so per-frame math stays off the JS thread
- Previewing a drag-to-reorder visually (a transform per row) while leaving the real order array untouched until the gesture actually ends, so a cancelled drag is a true no-op

## Included Sample Files

- `src/useSwipeToDelete.ts` — a hook wrapping a Pan gesture with a pure, unit-testable `decideSwipe()` function for the commit/snap-back call
- `src/useDragReorder.ts` — a hook that keeps `order` (real state) and `previewSlot` (visual-only offset) separate, committing the array exactly once on release
- `src/types.ts` — the shared gesture-input and decision types

## Design Rules

- A swipe's commit decision should read both distance *and* velocity on release — distance-only thresholds miss the common "fast, short flick" dismissal.
- Keep per-frame gesture math in worklets / shared values; only cross back to JS state on a discrete outcome (commit, cancel), not on every pointer move.
- During a reorder drag, every other row's position is a visual offset only — the underlying order is mutated once, on release, so an abandoned gesture needs no explicit rollback.
- Every gesture-driven destructive or reordering action needs a non-gesture path (a menu item, a keyboard-reachable control) — gesture-only interactions aren't reachable by everyone.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the swipe/drag gesture pattern,
not a specific client's production code or confidential implementation.
