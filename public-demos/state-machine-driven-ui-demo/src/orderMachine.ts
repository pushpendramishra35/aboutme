import type { MachineState, OrderEvent, OrderState } from "./types";

/**
 * The whole contract lives here: which events are legal from which state,
 * and what state they lead to. Anything not listed for the current state
 * is rejected by `send` before it can touch context — there is no code
 * path where two of these states can be "true" at once, unlike a set of
 * independent isLoading/isSuccess/isError booleans.
 */
const TRANSITIONS: Record<OrderState, Partial<Record<OrderEvent["type"], OrderState>>> = {
  idle: { SUBMIT: "submitting" },
  submitting: { SUCCESS: "success", FAILURE: "error", CANCEL: "idle" },
  error: { RETRY: "submitting", RESET: "idle" },
  success: { RESET: "idle" },
};

export const initialMachineState: MachineState = {
  state: "idle",
  context: { lastError: null, retryable: null },
};

/** Events legal from the current state — RETRY is pruned when the last error wasn't retryable. */
export function validEvents(current: MachineState): OrderEvent["type"][] {
  const table = TRANSITIONS[current.state];
  let events = Object.keys(table) as OrderEvent["type"][];
  if (current.state === "error" && !current.context.retryable) {
    events = events.filter((e) => e !== "RETRY");
  }
  return events;
}

/**
 * Pure reducer. Returns the same reference when an event isn't legal for
 * the current state, so callers can tell a no-op transition from a real one
 * with a simple `===` check instead of diffing fields.
 */
export function orderMachineReducer(current: MachineState, event: OrderEvent): MachineState {
  const legal = validEvents(current).includes(event.type);
  if (!legal) return current;

  const nextState = TRANSITIONS[current.state][event.type] as OrderState;

  if (event.type === "FAILURE") {
    return { state: nextState, context: { lastError: event.message, retryable: event.retryable } };
  }
  if (event.type === "SUBMIT" || event.type === "RETRY") {
    return { state: nextState, context: { lastError: null, retryable: null } };
  }
  return { state: nextState, context: current.context };
}
