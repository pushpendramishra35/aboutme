import { useCallback } from "react";
import {
  Gesture,
  GestureUpdateEvent,
  GestureStateChangeEvent,
  PanGestureHandlerEventPayload,
} from "react-native-gesture-handler";
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import type { SwipeDecision, SwipeGestureInput } from "./types";

/**
 * Pure decision function — exported on its own so the commit/snap-back logic
 * can be unit tested without mounting a gesture handler.
 */
export function decideSwipe(input: SwipeGestureInput): SwipeDecision {
  const pct = Math.abs(input.translationX) / input.rowWidth;
  const fastFlick = input.velocityX < -input.velocityThreshold;

  if (pct >= input.distanceThreshold) return { commit: true, reason: "distance" };
  if (fastFlick) return { commit: true, reason: "velocity" };
  return { commit: false };
}

interface UseSwipeToDeleteOptions {
  rowWidth: number;
  distanceThreshold?: number; // fraction of row width, default 0.4
  velocityThreshold?: number; // points/ms, default 0.6
  onCommit: (reason: "distance" | "velocity") => void;
  onCancel: () => void;
}

/**
 * Drives a row's translateX with a worklet so the drag never round-trips
 * through the JS thread per frame; the JS-side callbacks only fire once,
 * on commit or cancel, not on every pointer move.
 */
export function useSwipeToDelete({
  rowWidth,
  distanceThreshold = 0.4,
  velocityThreshold = 0.6,
  onCommit,
  onCancel,
}: UseSwipeToDeleteOptions) {
  const translateX = useSharedValue(0);

  const handleEnd = useCallback(
    (translationX: number, velocityX: number) => {
      const decision = decideSwipe({
        translationX,
        rowWidth,
        velocityX,
        distanceThreshold,
        velocityThreshold,
      });
      if (decision.commit && decision.reason) onCommit(decision.reason);
      else onCancel();
    },
    [rowWidth, distanceThreshold, velocityThreshold, onCommit, onCancel]
  );

  const pan = Gesture.Pan()
    .onUpdate((e: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
      translateX.value = Math.min(0, e.translationX);
    })
    .onEnd((e: GestureStateChangeEvent<PanGestureHandlerEventPayload>) => {
      const { translationX, velocityX } = e;
      runOnJS(handleEnd)(translationX, velocityX / 1000); // px/s -> px/ms
      translateX.value = withTiming(0, { duration: 0 }); // reset handled by parent re-render on commit
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const commitOffscreen = () => {
    translateX.value = withSpring(-rowWidth, { damping: 18, stiffness: 180 });
  };

  const snapBack = () => {
    translateX.value = withSpring(0, { damping: 20, stiffness: 220 });
  };

  return { pan, style, commitOffscreen, snapBack };
}
