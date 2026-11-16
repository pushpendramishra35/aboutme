import { useCallback, useRef, useState } from "react";
import type { Conflict, QueuedMutation } from "./types";

/**
 * Queues edits made while offline (or mid-flight) and replays them in order
 * once connectivity returns. A mutation only applies if the record's
 * revision still matches the one it was edited from; a mismatch is reported
 * as a conflict instead of being retried or overwritten silently.
 */
export function useOfflineQueue(syncToServer: SyncFn) {
  const [queue, setQueue] = useState<QueuedMutation[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const draining = useRef(false);

  const enqueue = useCallback((recordId: string, baseRev: number, text: string) => {
    setQueue((prev) => {
      const existing = prev.find((m) => m.recordId === recordId);
      if (existing) {
        // Coalesce: keep the freshest text, but preserve the original baseRev —
        // that's still the revision the pending edit is really based on.
        return prev.map((m) => (m.recordId === recordId ? { ...m, text } : m));
      }
      return [...prev, { id: `${recordId}-${baseRev}-${Date.now()}`, recordId, baseRev, text }];
    });
  }, []);

  const drain = useCallback(async () => {
    if (draining.current) return;
    draining.current = true;
    try {
      while (true) {
        const next = await popFirst(setQueue);
        if (!next) break;
        const result = await syncToServer(next);
        if (result.kind === "conflict") {
          setConflicts((prev) => [...prev, result.conflict]);
        }
      }
    } finally {
      draining.current = false;
    }
  }, [syncToServer]);

  return { queue, conflicts, enqueue, drain, setConflicts };
}

type SyncResult = { kind: "applied"; rev: number } | { kind: "conflict"; conflict: Conflict };
type SyncFn = (mutation: QueuedMutation) => Promise<SyncResult>;

function popFirst(
  setQueue: (fn: (prev: QueuedMutation[]) => QueuedMutation[]) => void
): Promise<QueuedMutation | undefined> {
  return new Promise((resolve) => {
    setQueue((prev) => {
      if (!prev.length) {
        resolve(undefined);
        return prev;
      }
      resolve(prev[0]);
      return prev.slice(1);
    });
  });
}
