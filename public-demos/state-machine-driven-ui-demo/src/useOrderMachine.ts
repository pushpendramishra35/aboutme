import { useReducer, useRef, useCallback, useEffect } from "react";
import { initialMachineState, orderMachineReducer, validEvents } from "./orderMachine";
import type { OrderEvent } from "./types";

interface SubmitFn {
  (): Promise<void>;
}

/**
 * Wraps the reducer with the one effectful piece — actually calling the
 * network — so the reducer itself stays pure and unit-testable. A second
 * `submit()` call while already submitting is a no-op: `send("SUBMIT")`
 * returns the unchanged state, so `runSubmit` below never fires twice.
 */
export function useOrderMachine(submitOrder: SubmitFn) {
  const [machine, dispatch] = useReducer(orderMachineReducer, initialMachineState);
  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; }, []);

  const send = useCallback((event: OrderEvent) => {
    dispatch(event);
  }, []);

  const runSubmit = useCallback(async () => {
    try {
      await submitOrder();
      if (mountedRef.current) send({ type: "SUCCESS" });
    } catch (err) {
      if (!mountedRef.current) return;
      const retryable = (err as { retryable?: boolean }).retryable ?? true;
      const message = err instanceof Error ? err.message : "Request failed";
      send({ type: "FAILURE", message, retryable });
    }
  }, [submitOrder, send]);

  const submit = useCallback(() => {
    const before = machine.state;
    send({ type: "SUBMIT" });
    // Only actually call the network if the transition was legal — guards
    // against firing a second request from a stray double click.
    if (before === "idle") runSubmit();
  }, [machine.state, send, runSubmit]);

  const retry = useCallback(() => {
    const before = machine.state;
    send({ type: "RETRY" });
    if (before === "error" && machine.context.retryable) runSubmit();
  }, [machine.state, machine.context.retryable, send, runSubmit]);

  return {
    state: machine.state,
    context: machine.context,
    validEvents: validEvents(machine),
    submit,
    retry,
    cancel: () => send({ type: "CANCEL" }),
    reset: () => send({ type: "RESET" }),
  };
}
