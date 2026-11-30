export type SwipeCommitReason = "distance" | "velocity";

export interface SwipeDecision {
  /** Whether the row should commit (delete) or snap back. */
  commit: boolean;
  /** Which signal caused a commit; undefined when the gesture snapped back. */
  reason?: SwipeCommitReason;
}

export interface SwipeGestureInput {
  /** Horizontal distance dragged, negative = left. */
  translationX: number;
  /** Row width in points, used to turn distance into a percentage. */
  rowWidth: number;
  /** Release velocity in points/ms, negative = moving left. */
  velocityX: number;
  /** Fraction of row width that counts as "far enough," e.g. 0.4. */
  distanceThreshold: number;
  /** Velocity (points/ms) fast enough to commit even under the distance threshold. */
  velocityThreshold: number;
}

export interface ReorderItem {
  id: string;
  label: string;
}
