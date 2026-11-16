# Offline-First Sync Demo

Illustrative reference for the pattern behind the [offline-first sync case study](../../case-studies/offline-first-sync.html)
and its [interactive demo](../../demos/offline-first-sync.html).

## What This Demo Shows

- Writing edits to a local store immediately, online or not, instead of blocking input on connectivity
- Tagging each queued mutation with the revision (`baseRev`) it was edited from
- Coalescing repeated edits to the same record into one pending mutation
- Draining the queue strictly in order on reconnect, and detecting a stale `baseRev` as a real conflict
- Resolving a conflict with an explicit user choice instead of last-write-wins or a silent auto-merge

## Included Sample Files

- `src/useOfflineQueue.ts` &mdash; a hook that queues edits, coalesces per record, and drains them in order against a sync function
- `src/ConflictBanner.tsx` &mdash; the UI for one surfaced conflict: server value, local value, keep-mine / take-theirs
- `src/types.ts` &mdash; the shared record, mutation and conflict types

## Design Rules

- A record's revision number is the cheapest signal for "did this change underneath me" &mdash; compare it before trusting a local edit is still valid.
- Coalesce a record's pending edits into one mutation; replaying every keystroke on reconnect is wasted work and a wasted conflict window.
- Drain the queue in strict order, one mutation at a time, so a conflict on an earlier record doesn't leave a later one applied against inconsistent state.
- Don't auto-resolve a conflict on free-text or operational data. Surface both versions and let the user decide; reserve automatic merge for data where a wrong merge is genuinely low-risk.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the offline-queue-and-conflict
approach, not a specific client's production code or confidential implementation.
