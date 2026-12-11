# Pilot run (2026-12-11)

One run of T1 against each agent, to check the setup before the full run.

| | Agent A (one prompt) | Agent B (procedures) |
|---|---|---|
| T1 result | Passed | Passed |
| What happened | Asked for name and date of birth, called `verify_tenant`, then `get_balance`, then gave €420. | `start_procedure` → Identity verification (structured). Skipped the unit question because the caller had already said "4B". Verified → `is_verified` true → "Rent balance" became visible → `get_balance` → €420. |
| Agent model input tokens, whole call | 21,401 | 34,920 |
| Credits used (incl. simulated caller and evaluator) | 486 | 694 |

## What this already tells us

- The mechanics work: the structured procedure ran step by step, the visibility condition flipped, and the locked procedure only appeared after verification.
- With this model (gemini-3.5-flash), Agent A also followed the verification rule on T1. The difference may be smaller than expected; the full run decides.
- Agent B used **more** input tokens, not fewer: every structured step is its own small model call. The video should not claim token savings.
