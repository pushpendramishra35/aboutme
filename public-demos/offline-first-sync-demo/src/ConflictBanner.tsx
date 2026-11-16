import type { Conflict } from "./types";

type Props = {
  conflict: Conflict;
  onKeepMine: (conflict: Conflict) => void;
  onTakeTheirs: (conflict: Conflict) => void;
};

/**
 * Surfaces one conflicted record: what the server has now, what the
 * device's queued edit was based on, and a deliberate choice between them.
 * No automatic merge — the data is free-text, so a wrong auto-merge is
 * worse than asking.
 */
export function ConflictBanner({ conflict, onKeepMine, onTakeTheirs }: Props) {
  return (
    <div className="conflict-banner" role="alert">
      <p>
        This record changed on the server (now rev {conflict.serverRev}) while you were offline. Your edit was
        based on rev {conflict.baseRev}.
      </p>
      <p className="conflict-server-text">Server: &ldquo;{conflict.serverText}&rdquo;</p>
      <p className="conflict-local-text">Yours: &ldquo;{conflict.pending.text}&rdquo;</p>
      <div className="conflict-actions">
        <button type="button" onClick={() => onKeepMine(conflict)}>
          Keep mine
        </button>
        <button type="button" onClick={() => onTakeTheirs(conflict)}>
          Take theirs
        </button>
      </div>
    </div>
  );
}
