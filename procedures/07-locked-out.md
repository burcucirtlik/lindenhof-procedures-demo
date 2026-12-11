---
name: Locked out
type: deterministic (structured), see 07-locked-out.json
trigger: The caller has lost their key or is locked out of their flat.
visibility: always
---
1. Verify the caller's identity (identity verification procedure).
2. State the locksmith fee: €149 at night (10 pm to 6 am, `is_night` is true), otherwise €89. In the same turn, ask the caller to explicitly agree to the fee. Don't book until they reply.
3. Only if they agree, call book_locksmith with fee_confirmed true, and tell them the locksmith arrives in about 45 minutes.
4. If they don't agree, don't book. Tell them they can call back any time.
