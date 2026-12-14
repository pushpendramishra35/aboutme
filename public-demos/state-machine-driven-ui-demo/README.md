# State-Machine-Driven UI Demo

Illustrative reference for the pattern behind the [state machines vs. flag soup case study](../../case-studies/state-machine-driven-ui.html)
and its [interactive demo](../../demos/state-machine-driven-ui.html).

## What This Demo Shows

- Replacing a spread of independent booleans (`isLoading` / `isSuccess` / `isError`) with one `state` field and a fixed transition table, so illegal combinations are unrepresentable instead of just unlikely
- Rejecting an event that isn't legal for the current state — a second `SUBMIT` while already `submitting` is a no-op, not a second in-flight request racing the first one home
- Carrying failure context (`lastError`, `retryable`) alongside the state instead of as yet another independent flag, and pruning `RETRY` from the valid-events list when the last failure wasn't retryable

## Included Sample Files

- `src/orderMachine.ts` — the transition table as plain data (`{ state: { event: nextState } }`), a pure reducer built from it, and `validEvents()` for answering "what can legally happen from here" without tracing every setter
- `src/useOrderMachine.ts` — a hook that wraps the reducer with the one effectful piece (the actual network call), guarding against firing a second request when a transition was rejected as illegal
- `src/types.ts` — the `OrderState`, `OrderEvent` and `MachineState` types the other two files share

## Design Rules

- Model the flow as one current state plus a fixed table of legal transitions, not as N independent booleans with 2^N theoretical combinations, only a handful of which mean anything.
- Write the table down as data. It should be possible to answer "what can happen from state X" by reading one object, not by tracing every `set*` call in the component.
- Reject an illegal event instead of applying it or debouncing it — rejection is what makes a race (a second submit, a stale response) structurally unreachable rather than just rare.
- Keep derived UI (spinner, banner) as a check against the single state field, never as a second flag kept in sync by hand.
- A state machine makes illegal *states* unrepresentable — it does not validate that every transition in the table is the right business decision. That still needs a human reviewing the table.

## Why This Exists

This demo is intentionally public-safe: a small, illustrative reference for the state-machine pattern, not a
specific client's production code or confidential implementation.
