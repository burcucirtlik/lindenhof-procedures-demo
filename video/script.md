# Script: "One voice agent, twelve kinds of calls: Procedures"

Happy path draft v2 · ~540 spoken words at ~140 wpm (≈3:50) plus ~60 s of live call audio ≈ 4:50. Hard limit 5:00: cut before adding anything.
Spoken text only. Lines in **[brackets]** are notes, not spoken. Lines starting with `>` are the live calls.

Flow: what the company wants → how it's usually built → why Procedures → two live calls → how it's built → the limit.

---

## 1 · What the company wants (0:00–0:35)

**[Face box.]**

I'm Burcu. **[YOUR LINE: one personal sentence.]**

Meet Lindenhof, a property management company I made up for this demo. They want a phone agent that answers tenants day and night. Broken heating, a lost key at midnight, "how much rent do I owe?", a gas smell in the hallway. Twelve kinds of calls.

Most of them are simple. But some are about safety, some about money, and some about who is allowed to hear what. Those have to go right every single time.

## 2 · How it's usually built (0:35–1:05)

**[Diagram: one big box full of rules.]**

The usual way is one big system prompt. Every rule for every call, sent to the model on every turn. It works for a while. Then the prompt grows, and the rule you need right now is buried between eleven you don't.

## 3 · Why Procedures (1:05–1:50)

**[Diagram: the box splits into twelve cards.]**

Procedures split that box into cards. Each card has a trigger, when it applies, and the instructions for that one job. The agent loads a card only when the call needs it.

Most cards are free-form: the agent keeps its judgement. Heating outage: ask a few questions, open a ticket.

The risky ones are structured: fixed steps, in a fixed order. Verify identity, then branch. And some cards stay hidden until a condition is true. Rent balance, bank details, deposit: the agent can't even see them until the caller is verified.

## 4 · Two calls (1:50–3:05)

**[Live call, you are the caller.]**

Here's the first one. I'll mention the gas almost as an afterthought.

> **You:** Hi, two things. My neighbour is really loud at night. Oh, and it smells a bit like gas in the hallway.
>
> **[Agent: leave the building, no switches, no flames, call 112 if anyone is in danger, transfers you to a human.]**

It put the noise aside and went straight to safety. That's the emergency card. It's structured, so the safety line, the 112 line and the transfer are fixed steps, not suggestions.

**[Live call. call_time set to 23:05, is_night to true.]**

Second one. It's five past eleven at night.

> **You:** I'm locked out, can you send someone?
>
> **[Agent asks name, flat, date of birth, verifies you, says the night rate is 149 euros, asks if you agree, you agree, it books.]**

Verify, price, agreement, booking. The night rate comes from a flag the app sends with the call, not from the model's guess. And the locksmith is booked only after I said yes.

## 5 · How it's built (3:05–4:15)

**[Repo on screen: procedures/ folder.]**

Every card is a small Markdown file in this repo. Twelve files.

**[Terminal: Claude Code + ElevenLabs MCP.]**

I didn't click through the dashboard. Claude Code read the files and created everything through the ElevenLabs MCP server: the tools, the procedures, the agent.

**[Dashboard: structured steps, then the visibility condition.]**

Here's what it built. The verification card: ask, call the verify tool, branch. When it succeeds, it sets a variable, is_verified, to true. The rent balance card has one condition: visible only when is_verified is true.

**[Validation error on screen.]**

The first publish failed: parameter overrides need a request_body prefix. The platform checks structured procedures before they go live. Fixed, published.

**[Test results on screen.]**

Then I tested it with simulated callers, on a smaller, cheaper model. Gas call, transfer in the same turn: procedures two out of two, one prompt zero out of two. The tests also caught three bugs in my own procedures. I fixed them; the rerun passed six out of six. But the transcripts showed one the tests missed: before the caller gave a birth date, the model invented one to fill the tool call. Now that's a test condition too, and it's fixed. Read the transcripts, not just the score.

<!-- Numbers: results/round2.md (gas call), results/round3.md (fixes, 6/6, invented birth date), results/round4.md (birth date fixed: 0 of 6). -->


## 6 · The limit and close (4:15–4:45)

**[Backend code on screen.]**

One thing to remember. A hidden card is not access control. In this repo, the backend refuses to return a balance without the token from the verify step. Procedures make the agent behave; your backend keeps the data safe.

**[Face box.]**

Start with one card: the call your agent gets wrong most often. The repo and the docs are linked below.
