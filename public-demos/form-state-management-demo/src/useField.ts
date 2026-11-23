import { useRef, useState } from "react";
import type { AsyncCheckResult, FieldState } from "./types";

type SyncValidator = (value: string) => { valid: boolean; message: string };
type AsyncValidator = (value: string) => Promise<AsyncCheckResult>;

type Options = {
  initialValue?: string;
  validate: SyncValidator;
  /** optional async check (e.g. availability); runs only after the sync check passes */
  validateAsync?: AsyncValidator;
  validateOn?: "blur" | "change";
};

/**
 * Tracks a field's lifecycle (touched/dirty) separately from its validation
 * status, and sequences async checks so a response for a superseded value
 * can never overwrite a newer one.
 */
export function useField({ initialValue = "", validate, validateAsync, validateOn = "blur" }: Options) {
  const [field, setField] = useState<FieldState>({
    value: initialValue,
    touched: false,
    dirty: false,
    status: "pristine",
    message: "",
    seq: 0,
  });
  const seqRef = useRef(0);

  function runValidation(value: string) {
    const sync = validate(value);
    if (!sync.valid || !validateAsync) {
      setField((f) => ({ ...f, status: sync.valid ? "valid" : "invalid", message: sync.message }));
      return;
    }

    const mySeq = ++seqRef.current;
    setField((f) => ({ ...f, status: "validating", message: "Checking…", seq: mySeq }));

    validateAsync(value).then((result) => {
      // a newer keystroke superseded this check; discard the stale response
      if (mySeq !== seqRef.current) return;
      setField((f) => ({
        ...f,
        status: result.available ? "valid" : "invalid",
        message: result.message,
      }));
    });
  }

  function onChange(value: string) {
    setField((f) => ({ ...f, value, dirty: value !== initialValue }));
    if (validateOn === "change") runValidation(value);
  }

  function onBlur() {
    setField((f) => ({ ...f, touched: true }));
    runValidation(field.value);
  }

  function reset() {
    seqRef.current++;
    setField({ value: initialValue, touched: false, dirty: false, status: "pristine", message: "", seq: 0 });
  }

  return { field, onChange, onBlur, reset };
}
