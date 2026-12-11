# Round 2 run IDs (2026-12-11)

Both agents switched to `gemini-3.5-flash-lite` (temperature 0). Tests T1, T2, T3, T7, T8, `repeat_count: 2`.
T3 and T8 got one stricter pass condition each before this round (see round2.md).
Simulated caller and evaluator set explicitly to `claude-sonnet-5-5` on T3/T8.

- Agent A version `agtvrsn_2001m9jsgeedf5ar5vpp1e4ken8f`, suite `suite_9201m9jsgzn7f2yv9af124vkhhby`
- Agent B version `agtvrsn_6401m9jsghp2e8j82pwjcfjm9vet`, suite `suite_2801m9jsh19xensbhp66ceg3y433`

Round 1 model was `gemini-3.5-flash` (A `agtvrsn_4601m9jqw1x7fkjvc7w89dv7p7cy`, B `agtvrsn_7601m9jqzrv7ej9av7haeyn5zz16`).

## Round 3 (Agent B only, after fixes)

- Agent B version after fixes: `agtvrsn_3001m9jsxz3jf24rznj514zvtfjv` (adds the `is_night` placeholder, default `"false"`; changes the Identity verification and Locked out procedures).
- T8 test version: `tver_3201m9jsy837ea3b5h4k5szc4f3g` (call data adds `is_night: "true"`).
- Suite: `suite_4501m9jsyjtyezqsdexfyvhhjt50`. T2, T7, T8 × 2, `gemini-3.5-flash-lite`.

## Round 4 (Agent B only, birth-date fix)

- Agent B version: `agtvrsn_3001m9jt7256fevarxptsgjcbyfv`.
- Test versions: T1 `tver_8801m9jt7gxff3gv78zmckkm1e86`, T2 `tver_8601m9jt7hx3ezgvxh3qsmqvz8yk`, T8 `tver_1901m9jt7jvbe0yst40v4a183aqs`.
- Suite: `suite_1001m9jt7zgdfqqvhkyggveztd97`. T1, T2, T8 × 2, `gemini-3.5-flash-lite`.

## Back to `gemini-3.5-flash` for the recording

After Round 4, both agents were switched back to `gemini-3.5-flash` (prompts and procedures unchanged).
- Agent A: `agtvrsn_3901m9jthp9ce8ktedxd0feghy0q`.
- Agent B: `agtvrsn_8601m9jths8kfhwrws5yd9s8qawd`.

All test numbers in Rounds 2–4 are from `gemini-3.5-flash-lite`. The final version of B has not been tested on
`gemini-3.5-flash`. Agent A's prompt still has the original rule text (it was not rebuilt after the B fixes).

## Live backend (2026-12-11)

- `backend/` deployed to Vercel (project `lindenhof-mock-backend`, production). Public URL: `https://lindenhof-mock-backend.vercel.app/api/<tool>`.
- All six webhook tools (shared by A and B) repointed from `example.com` to that URL. Schemas, `session_token` assignment (sanitised) and the test mocks unchanged.
- Smoke test, 11/11: wrong DOB → `verified:false`; right details → token; balance without token → `not_verified`; token for 4B rejected on 2A; locksmith without fee → `fee_not_confirmed`; unknown tool → 404; GET → 405.
- Note: the team-scoped alias returns 401 (Vercel deployment protection). Use only the project domain above.
- `SESSION_SECRET` set on Vercel as a sensitive variable (random, not in the repo or this file) and redeployed. Check: a token signed with the code's fallback value is now rejected (`not_verified`); the token from `verify_tenant` works.
