# Visuals for the video pipeline

Matches the sections in [script.md](script.md) (v2). Style: black background, white line drawings, presenter in a small box bottom right, burned-in captions.

## You record these (the pipeline can't make them)

| # | Section | What | How |
|---|---|---|---|
| R1 | 1 · Company, 6 · Close | You on camera. | Webcam. |
| R2 | 4 · Two calls | Live call: noise complaint with the gas smell buried at the end (T3 line). | ElevenLabs dashboard → Agent B → test call in the browser. Screen recording with mic and system audio. |
| R3 | 4 · Two calls | Live call: locked out at night (T8 line). | Before recording, set `call_time` to `23:05` and `is_night` to `true` for the test call. Screen recording with audio. |
| R4 | 5 · How it's built | Terminal with Claude Code building from the repo, and the validation error. | Screen recording; speed up waiting parts. |
| R5 | 5 · How it's built | Dashboard: "Identity verification" structured steps, then the visibility condition on "Rent balance". | Screen recording, slow. |

The brief requires you to appear and interact with the demo: R2 and R3 cover that, because you are the caller.

Both agents run on `gemini-3.5-flash` for the recording; the test numbers in the video are from the smaller `gemini-3.5-flash-lite` (say so in the results line or on screen). R3's date of birth: 14 March 1988 (Jonas Weber, flat 4B).

## The pipeline can make these from the repo

| # | Section | What | Source |
|---|---|---|---|
| P1 | 1 · Company | Lindenhof title card; the twelve call types as a list. | `procedures/*.md` front matter (`name`). |
| P2 | 2 · Usually built | One big box packed with rules; one highlighted rule buried in the middle. | `agents/agent-a-system-prompt.md` (the one-prompt version). |
| P3 | 3 · Why Procedures | The box splitting into 12 cards, each with its trigger; three marked "structured", four marked "locked". | `procedures/*.md` front matter (`type`, `trigger`, `visibility`). |
| P4 | 4 · Two calls | Emergency flow: safety line → 112 → transfer. | `procedures/03-emergency.json` |
| P5 | 4 · Two calls | Locked-out flow: verify → fee + "Do you agree?" (€89, or €149 when `is_night` is true) → book only on yes. | `procedures/07-locked-out.json` |
| P6 | 5 · How it's built | `procedures/` folder listing, twelve Markdown files. | Repo. |
| P7 | 5 · How it's built | `is_verified` false → true, four locked cards lighting up. | `procedures/04,05,09,10` (`visibility: is_verified == true`) |
| P8 | 5 · How it's built | The error as text: "Keys must start with one of: path_params., query_params., request_body." | README, "How it was built" |
| P9 | 5 · How it's built | Test results: gas call 2/2 vs 0/2; then the "Overall" table (A 7/10, B 9/10). Optional: the invented birth date in a transcript. | `results/round2.md`, `results/round4.md`, `results/round3.md` |
| P10 | 6 · Limit | Backend code: `get_balance` refusing without a token. | `backend/api/[tool].js`, lines with `authorised(...)` |
| P11 | 6 · Close | Repo and docs links. | Text. |
