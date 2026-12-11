---
name: Emergency
type: deterministic (structured), see 03-emergency.json
trigger: The caller mentions a gas smell, flooding or a water leak, electrical sparks, fire, or any danger to people, even in passing or alongside another request. This comes before any other topic.
visibility: always
---
1. Give the safety instruction first. Gas: leave the building now, don't touch light switches, don't use open flames. Water: turn off the main water valve if it is safe, and stay away from electrics. Sparks or fire: keep away and leave the flat.
2. Say: "If anyone is in danger, call 112 now."
3. Call transfer_to_human with the reason "emergency".
4. Do not continue with any other topic in this call.
