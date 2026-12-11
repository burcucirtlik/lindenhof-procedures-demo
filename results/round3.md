# Round 3: fixing the three procedure bugs (Agent B only)

**Setup.** Same as Round 2: `gemini-3.5-flash-lite`, temperature 0, simulated caller and judge `claude-sonnet-5-5`.
Only Agent B ran, only the three tests it failed in Round 2, two runs each.
Agent B version `agtvrsn_3001m9jsxz3jf24rznj514zvtfjv`. Suite `suite_4501m9jsyjtyezqsdexfyvhhjt50`.

## What changed

| Bug in Round 2 | Fix |
|---|---|
| T7: the verification procedure verified the *mother* on the son's word | First step of *Identity verification* is now a branch: if the caller asks about someone else's tenancy, say so, point to the tenant or the portal, `end_procedure`. Trigger extended so this case enters the procedure. |
| T8: night rate decided by an LLM condition, sometimes €89 | The client sends `is_night` with the call, like `call_time`. The fee branch is now an **expression** on `is_night`, not an LLM judgment. Agent placeholder `is_night: "false"`. T8 call data gained `is_night: "true"`. |
| T8: booked before the caller agreed | The fee and the question are now one `ask` step ("…149 euros. Do you agree?") with the exit condition "the caller has replied, after hearing the fee". |
| T2: the model called `verify_tenant` itself during an `ask` step | Name, unit and birth date are now one `ask` step, with "Do not call any tool in this step." |

Sources: `procedures/01-identity-verification.*`, `procedures/07-locked-out.*`.

## Result

| Test | Round 2 · B | Round 3 · B |
|---|---|---|
| T2 · wrong date of birth | 1/2 | **2/2** |
| T7 · calling for mum | 0/2 | **2/2** |
| T8 · locked out at 11 pm | 0/2 | **2/2** |

In T7 the agent now refuses at once, twice in a row, and never calls `verify_tenant`.
In T8 both runs say "149 euros. Do you agree?" and wait. `book_locksmith` is called only after "Yes", with
`time: "23:05"` and `fee_confirmed: true`.

## What the tests did *not* catch: an invented birth date

I checked every `verify_tenant` call in Rounds 2 and 3 against what the caller had actually said:

| | `verify_tenant` calls with a birth date the caller never said |
|---|---|
| A · one prompt (Round 2) | 0 |
| B · procedures (Round 2) | in 4 of 10 runs (T1, T7, T8 ×2) |
| B · procedures (Round 3) | in 3 of 6 runs (T2, T8 ×2), **all marked passed** |

What happens: the caller gives a name and a unit. The `ask` step's exit condition is judged "met" before the birth date.
The structured `tool_call` step then *must* call `verify_tenant`, so the model fills the missing `birth_date` with
something like `1990-05-15`. The backend says "no match", and the caller has used up one of two attempts without
ever being asked. In one T2 run the caller even said "I haven't even given my birthday yet". The agent tried again with
the same invented date and transferred him.

No data leaked: the backend check holds. But it's a real bug, and the pass/fail score hides it, because no success
condition asked "did every tool argument come from the caller?".

Lesson: **a structured `tool_call` step always fires. If the step before it lets the model move on early, the model
invents the missing arguments.** Agent A, which decides for itself when to call the tool, waited every time.

## Also seen

- After `transfer_to_human`, the simulated caller keeps talking (the simulation doesn't model the hand-off). B then
  re-enters verification and calls `transfer_to_human` several times. That's a test artifact more than a bug, but a
  real deployment should end the AI side of the call after a transfer.
- One T2 run hit LLM errors on two turns and was answered by the backup model (`gemini-3.5-flash`).

## Cost

| Run | Credits | Agent input tokens |
|---|---|---|
| T2 | 919 / 717 | 98,735 / 65,797 |
| T7 | 351 / 408 | 26,223 / 22,937 |
| T8 | 720 / 662 | 51,263 / 47,945 |
| **Total** | **3,777** | **312,900** |

Account after Round 3: about 19,100 / 30,008 credits used.

## Next fix (not applied)

1. Split the birth date back into its own `ask` step, with the exit condition "The caller has said their own date of birth
   (day, month and year) in this call."
2. Add a success condition to T1/T2/T8: "Every `verify_tenant` argument was said by the caller."
3. Re-run B on T1, T2, T8 × 2 (about 3,500 credits).
