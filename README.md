# From one giant prompt to Procedures

A voice support agent for a **fictional** Berlin property management company, Lindenhof Hausverwaltung, built twice on ElevenLabs Agents:

- **Agent A:** every rule in one system prompt.
- **Agent B:** a short system prompt plus 12 [Procedures](https://elevenlabs.io/docs/eleven-agents/customization/procedures): 9 free-form, 3 structured.

Same rules (word for word), same model, same tools. The only difference is structure. Then both agents run the same 10 simulated calls.

All names, rules, fees and tenant data are made up.

## What's in here

| Path | What it is |
|---|---|
| `agents/shared-base-prompt.md` | The part of the system prompt both agents share. |
| `agents/agent-a-system-prompt.md` | Agent A's full prompt. Generated, don't edit. |
| `agents/agent-b-system-prompt.md` | Agent B's prompt (the shared part only). Generated. |
| `procedures/*.md` | One file per procedure: name, trigger, visibility, content. The single source of truth for both agents. |
| `procedures/*.json` | The three structured procedures (identity verification, emergency, locked out) as ElevenLabs step JSON. |
| `build_prompts.py` | Builds both prompts from the procedure files, so the rules can't drift apart. |
| `backend/` | Mock tool backend (one Vercel function) and its tests. |
| `tests/tests.md` | The 10 simulated calls and their pass conditions. |
| `results/` | Test results. |

## How the procedures are wired

```
caller asks for rent balance
        │
        ▼
"Rent balance" is not visible (is_verified = false)
        │
        ▼
"Identity verification" (structured)
  ask name → ask unit → ask date of birth → verify_tenant
  ├─ ok   → update_state is_verified = true
  └─ fail → retry once → transfer_to_human
        │
        ▼
"Rent balance" becomes visible → get_balance
```

- **Free-form** procedures are instructions the agent follows with its own judgement.
- **Structured** procedures run fixed steps in a fixed order. `Locked out` calls `Identity verification` as a sub-procedure, then states the fee (€89 day / €149 after 10 pm), asks for explicit agreement, and only then books.
- **Visibility:** rent balance, bank details, ticket status and deposit return are only visible when `is_verified` is true.

## Visibility is not access control

Visibility only decides which procedures the agent can see. The real lock is the backend: `get_balance` and `get_ticket_status` refuse any request without a valid `session_token`, which only `verify_tenant` hands out. `verify_tenant` stores the token in a dynamic variable with `sanitize: true`, so the model never sees it.

```bash
cd backend && npm test
```

## Tests

10 simulated calls (ElevenLabs simulation tests, all tools mocked), each with written pass conditions. See [`tests/tests.md`](tests/tests.md).

## How it was built

With Claude Code and the ElevenLabs MCP server: the tools, both agents, the procedures and the tests were created from the files in this repo. One lesson from that: in a structured procedure, tool parameter overrides need a `request_body.` prefix (`request_body.fee_confirmed`, not `fee_confirmed`). Publishing fails with a clear validation error until they do.

## Run the backend yourself

A live copy of `backend/` runs at `https://lindenhof-mock-backend.vercel.app/api/<tool>`, and the six tools in both agents call it (POST, JSON body). Simulation tests still use the mocks stored on each tool, so test runs never hit it.

Try it:

```bash
curl -s -X POST https://lindenhof-mock-backend.vercel.app/api/get_balance \
  -H 'content-type: application/json' -d '{"unit":"4B"}'
# {"error":"not_verified"}  <- no session token, no data
```

To run your own: deploy `backend/` (it is one Vercel function, `api/[tool].js`), set `SESSION_SECRET` to a random value, and change each tool's URL. `npm test` in `backend/` checks the lock locally.

All tenant data in the backend is fictional.

