import { useRef, useState } from "react";
import type { MutationStatus, OptimisticMutation } from "./types";

type Options<T> = {
  apply: (current: T) => T;
  request: (next: T, previous: T) => Promise<T>;
};

/**
 * Applies `apply` to local state immediately, then runs `request` in the
 * background. On success the state reconciles to the server's value; on
 * failure it restores the snapshot taken before the optimistic change, not
 * an inverse of `apply` — the two aren't always the same operation.
 */
export function useOptimisticMutation<T>(initial: T, { apply, request }: Options<T>) {
  const [value, setValue] = useState<T>(initial);
  const [status, setStatus] = useState<MutationStatus | "idle">("idle");
  const pending = useRef<OptimisticMutation<T> | null>(null);

  async function mutate() {
    if (pending.current) return; // one in flight at a time per control

    const snapshot = value;
    const next = apply(snapshot);
    const id = Math.random().toString(36).slice(2);

    pending.current = { id, status: "pending", snapshot };
    setValue(next);
    setStatus("pending");

    try {
      const serverValue = await request(next, snapshot);
      if (pending.current?.id !== id) return; // superseded by a newer mutation
      setValue(serverValue);
      setStatus("committed");
    } catch {
      if (pending.current?.id !== id) return;
      setValue(snapshot); // restore the exact prior value, not a guessed inverse
      setStatus("rolled_back");
    } finally {
      if (pending.current?.id === id) pending.current = null;
    }
  }

  return { value, status, mutate };
}
