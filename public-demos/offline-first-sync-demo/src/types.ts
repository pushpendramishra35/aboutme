export type Record = {
  id: string;
  text: string;
  rev: number;
};

export type SyncStatus = "synced" | "queued" | "conflict";

export type QueuedMutation = {
  id: string;
  recordId: string;
  baseRev: number;
  text: string;
};

export type Conflict = {
  recordId: string;
  baseRev: number;
  serverRev: number;
  serverText: string;
  pending: QueuedMutation;
};
