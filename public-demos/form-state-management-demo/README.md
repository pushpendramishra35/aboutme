# Form State Management Demo

Illustrative reference for the pattern behind the [form state management case study](../../case-studies/form-state-management.html)
and its [interactive demo](../../demos/form-state-management.html).

## What This Demo Shows

- Tracking a field's lifecycle (`touched`, `dirty`) separately from its validation status (`pristine` &rarr; `validating` &rarr; `valid` / `invalid`)
- Sequencing async validation requests so a response for a value the user has since changed is discarded instead of applied
- Gating submit on explicit field validity and an in-flight `submitting` flag, not on "no visible errors right now"

## Included Sample Files

- `src/useField.ts` &mdash; a hook that runs sync and optional async validation, sequences the async check, and separates lifecycle from status
- `src/SignupForm.tsx` &mdash; a small form composed from the hook, with the submit gate read from field status rather than recomputed from scratch
- `src/types.ts` &mdash; the shared field-state and async-check types

## Design Rules

- A field's `touched`/`dirty` flags answer "has the user interacted with this," not "is this field valid" &mdash; keep them separate from `status`.
- Give every async validation request a sequence number; only apply a response if it still matches the field's latest request.
- Submit should require every required field to be explicitly `valid`, plus a `submitting` guard &mdash; never infer readiness from the absence of an error.
- On submit failure, reset the `submitting` flag and surface the error, but never clear field values.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the field-lifecycle-and-async-validation
approach, not a specific client's production code or confidential implementation.
