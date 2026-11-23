import { useMemo } from "react";
import { useField } from "./useField";
import type { AsyncCheckResult } from "./types";

const TAKEN_USERNAMES = ["admin", "root", "test", "demo"];

function checkUsernameAvailable(value: string): Promise<AsyncCheckResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const taken = TAKEN_USERNAMES.includes(value.toLowerCase());
      resolve({
        available: !taken,
        message: taken ? `"${value}" is already taken.` : `"${value}" is available.`,
      });
    }, 500);
  });
}

/** Signup form built on useField — real submit gating lives in canSubmit, not in render. */
export function SignupForm({ onSubmit }: { onSubmit: () => Promise<void> }) {
  const username = useField({
    validate: (v) =>
      v.length < 3 || v.length > 20
        ? { valid: false, message: "Must be 3–20 characters." }
        : { valid: true, message: "" },
    validateAsync: checkUsernameAvailable,
  });

  const email = useField({
    validate: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
        ? { valid: true, message: "" }
        : { valid: false, message: "Enter a valid email address." },
  });

  const canSubmit = useMemo(
    () => username.field.status === "valid" && email.field.status === "valid",
    [username.field.status, email.field.status]
  );

  return {
    username,
    email,
    canSubmit,
    submit: () => (canSubmit ? onSubmit() : Promise.resolve()),
  };
}
