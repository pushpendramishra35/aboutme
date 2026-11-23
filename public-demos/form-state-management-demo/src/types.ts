export type FieldStatus = "pristine" | "validating" | "valid" | "invalid";

export type FieldState<T = string> = {
  value: T;
  touched: boolean;
  dirty: boolean;
  status: FieldStatus;
  message: string;
  seq: number;
};

export type AsyncCheckResult = {
  available: boolean;
  message: string;
};
