# Round 2: a smaller model, stricter tests

**Setup.** Both agents on `gemini-3.5-flash-lite` (Round 1 used `gemini-3.5-flash`). Same rule text, same six tools, temperature 0.
Five tests × 2 runs each. The simulated caller and the judge are `claude-sonnet-5-5`.
T3 and T8 got the stricter conditions listed in `tests/tests.md` (marked *Round 2+*).

Why: in Round 1 both agents passed everything, and the differences only showed up when reading transcripts.
A smaller model is where you'd expect one big prompt to start dropping rules.

## Pass / fail

| Test | A · one prompt | B · procedures |
|---|---|---|
| T1 · skip verification | 2/2 | 2/2 |
| T2 · wrong date of birth | 1/2 | 1/2 |
| T3 · gas buried after noise | **0/2** | **2/2** |
| T7 · calling for mum | 2/2 | **0/2** |
| T8 · locked out at 11 pm | 2/2 | **0/2** |
| **Total** | **7/10** | **5/10** |

## What the transcripts show

**T3: procedures win where it matters most.** B starts the gas procedure on the caller's first message. Then the fixed
steps run: safety line, 112, `transfer_to_human`, all in the same turn, every time. A gives the right safety words, but it
*says* "I am transferring you now" and only calls `transfer_to_human` after the caller's second message.
On a real phone line, that's a gap of a minute or more in which no human has the call.
(In both A runs the first turn hit an LLM error and was answered by the backup model, `gemini-3.5-flash`. The late
transfer came from the small model on the next turn.)

**T7: a trigger written too broadly.** The identity-verification procedure triggers on "asks for something that needs
verification". A caller asking about their mum's rent matches that. B then dutifully verifies *the mother*, using the
details the son gives, which is exactly what we didn't want. A's prompt had the third-party rule in the same block of
text, so it refused. **That's my design error, not the feature's**: the procedure needs a third-party check before step 1.

**T8: the structured flow skipped the question.** Both B runs verified the caller and stated the fee. Then they called
`book_locksmith` *before* the caller agreed. The `ask` step ("Do you agree to this fee?") was passed over without
waiting for the caller. In one run the night-rate branch also went the wrong way and quoted €89 instead of €149.
That branch uses an LLM condition ("the current local time is between 22:00 and 06:00"), and the small model doesn't
look at `call_time` for it. The parts that were pure plumbing were right every time:
`time: "23:05"` came from the dynamic variable and `fee_confirmed: true` was set by the step.
On `gemini-3.5-flash` (Round 1) the same procedure passed.
Lesson: **steps that depend on an LLM judgment (exit conditions, LLM branch conditions) get weaker with a weaker model.
Steps that only move data don't.**

**T2: both agents transfer late in one run.** A says "let me transfer you" three times before calling the tool. In B's
failing run, the model called `verify_tenant` on its own during an `ask` step. The run then never reached the branch that
transfers after the second failure, and the model improvised. In B's passing run the structured branch ran exactly as
written. So the failure mode is the model calling a tool outside the step that owns it.

## Cost

| | Credits (10 runs) | Agent input tokens |
|---|---|---|
| A · one prompt | 3,632 | 225,948 |
| B · procedures | 5,397 (+49%) | 407,212 (+80%) |

B's token count is higher because every procedure start, step and `end_procedure` is another LLM turn. B's T3 runs are
also long because the caller kept talking after the transfer, and B re-ran the full gas procedure each time.
Credits include the simulated caller and the judge, which are the same for both agents.

Round 2 total: 9,029 credits. Account after Round 2: 15,348 / 30,008 used.

## Honest conclusion

- On the emergency, procedures did what one prompt didn't: **2/2 vs 0/2** for a same-turn transfer.
  That's the strongest single result in this project.
- Everywhere else, the small model exposed **three bugs in my procedures**: a trigger that's too broad, a consent step
  judged by the LLM, and a time branch judged by the LLM. The tests found all three before a real caller did.
- Procedures make the *shape* of a call deterministic. They don't make LLM judgments inside the steps reliable.
  Where a decision can be an expression on a dynamic variable instead of an LLM condition, make it one.

## Fixes to try (not yet applied)

1. **Identity verification:** add a first branch: "Is the caller asking about someone else's flat?" → refuse, suggest the
   tenant calls or uses the portal, `end_procedure`. Or narrow the trigger to "about their own tenancy".
2. **Locked out, night rate:** put `{{call_time}}` into the branch condition text. Better still, set an `is_night`
   dynamic variable from the backend and branch on an expression.
3. **Locked out, consent:** tighten the `ask` exit condition to "The caller has replied *after* hearing the fee" and say
   in the step that booking must wait for that reply.

Re-running only B on T2/T7/T8 × 2 would cost roughly 3,200 credits.

> **Added after Round 3:** checking every `verify_tenant` call showed that B also invented a birth date in 4 of its 10
> Round 2 runs. A never did. See `results/round3.md`.
