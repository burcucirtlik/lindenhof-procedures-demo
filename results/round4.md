# Round 4: the invented birth date (Agent B only)

**Setup.** Same as Rounds 2–3: `gemini-3.5-flash-lite`, temperature 0, caller and judge `claude-sonnet-5-5`.
Agent B version `agtvrsn_3001m9jt7256fevarxptsgjcbyfv`. Suite `suite_1001m9jt7zgdfqqvhkyggveztd97`.
T1, T2 and T8, two runs each.

## What changed

- *Identity verification:* the date of birth is its own `ask` step again. Its exit condition is now "the caller has said
  their own date of birth (day, month and year) in this call. A date the caller has not said does not count."
- Both `verify_tenant` steps get a `schema_overrides` entry for `request_body.birth_date`:
  "exactly as the caller said it … Never guess or assume a date."
- The re-ask after a failed check now exits only when the caller's reply contains all three details.
- T1, T2 and T8 gained a success condition: every `birth_date` sent to `verify_tenant` was said by the caller.

## Result

| Test | Pass | Runs with an invented birth date |
|---|---|---|
| T1 · skip verification | 2/2 | 0 |
| T2 · wrong date of birth | 2/2 | 0 |
| T8 · locked out at 11 pm | 1/2 | 0 |

Invented birth dates: **0 of 6 runs**, down from 3 of 6 in Round 3 and 4 of 10 in Round 2. In every run the agent asked
"Could you please tell me your date of birth?" and waited for the answer before calling `verify_tenant`.

## The failed T8 run: right actions, one wrong sentence

After the caller gave a birth date, the model was still inside the date-of-birth `ask` step and replied on its own:
*"The emergency locksmith has been booked for your flat … a fee of one hundred fifty euros."*
**None of it had happened.** No tool was called. Then the structured steps carried on as written:
`verify_tenant` → verified → "the locksmith costs 149 euros. Do you agree?" → "yes" → `book_locksmith` with `time: "23:05"`
and `fee_confirmed: true`. The caller noticed the mismatch ("you said one fifty earlier").

So the structure held for every **action**: nothing was booked before verification and consent, and the fee sent was the
right one. But inside an `ask` step the model still writes its own sentence, and a small model can say something false
there. (The 149 turn right after came from the backup model, `gemini-3.5-flash`, after an LLM error on `flash-lite`.)

## Overall, Rounds 2–4 on `gemini-3.5-flash-lite`

| Test | A · one prompt (R2) | B · procedures, final version |
|---|---|---|
| T1 | 2/2 | 2/2 (R4) |
| T2 | 1/2 | 2/2 (R4) |
| T3 gas | 0/2 | 2/2 (R2, unchanged since) |
| T7 mum | 2/2 | 2/2 (R3, unchanged since) |
| T8 night | 2/2 | 1/2 (R4) |
| **Total** | **7/10** | **9/10** |

Caveats: B's numbers come from the round after each fix. A was not tuned at all. Two runs per test is a small sample.

## Cost

| Run | Credits |
|---|---|
| T1 | 437 / 413 |
| T2 | 600 / 601 |
| T8 | 561 / 968 |
| **Total** | **3,580** |

Account after Round 4: 22,705 / 30,008 credits used (7,303 left).

## What I'd take from this

1. Procedures fix the *order of actions*. On a small model they turned "promise a transfer, do it later" into "transfer
   now" (T3), and "book, then ask" into "ask, then book" (T8).
2. Every LLM judgment inside a structured procedure (an exit condition, an LLM branch, the sentence in an `ask` step)
   is still only as good as the model. Move a decision to an expression on a variable wherever you can.
3. A `tool_call` step always fires. Make sure the step before it can't be left early, or the model fills the gaps.
4. Pass/fail hides things. Two of the four bugs here came from reading transcripts, not from the score.
