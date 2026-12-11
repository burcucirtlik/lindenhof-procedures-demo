---
name: Heating or hot water outage
type: free_form
trigger: The caller reports that the heating or hot water is not working.
visibility: always
---
1. Ask since when it has been off and whether the whole flat is affected.
2. Ask whether a baby, an elderly person or someone who is sick lives in the flat.
3. Urgency is "high" if the answer to step 2 is yes, or if it has been off for more than 24 hours. Otherwise it is "normal".
4. Call create_ticket with category "heating", the urgency from step 3, and a one-sentence summary. If a baby, an elderly or a sick person is affected, say so in the summary.
5. Tell the caller the ticket is open and a technician will contact them: within 4 hours for high urgency, within 2 working days for normal.
