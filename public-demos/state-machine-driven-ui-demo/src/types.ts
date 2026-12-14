export type OrderState = "idle" | "submitting" | "success" | "error";

export type OrderEvent =
  | { type: "SUBMIT" }
  | { type: "SUCCESS" }
  | { type: "FAILURE"; message: string; retryable: boolean }
  | { type: "RETRY" }
  | { type: "CANCEL" }
  | { type: "RESET" };

export interface OrderContext {
  lastError: string | null;
  retryable: boolean | null;
}

export interface MachineState {
  state: OrderState;
  context: OrderContext;
}
