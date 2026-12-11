---
name: Identity verification
type: deterministic (structured), see 01-identity-verification.json
trigger: The caller needs to be verified, or asks for something that needs verification (rent balance, bank details, ticket status, deposit), and is not verified yet. This includes a caller asking about someone else's tenancy.
visibility: always
---
1. If the caller is asking about another person's tenancy (a parent, partner, child or neighbour), don't verify anyone. Say you can only discuss a tenancy with the tenant, who can call directly or use the tenant portal, and stop.
2. Ask for the caller's full name and unit number, one at a time. Skip any detail they already gave. Don't call any tool while asking.
3. Ask for their date of birth. Move on only once the caller has said it (day, month and year).
4. Call verify_tenant, with the date of birth exactly as the caller said it. Never guess a date.
5. If verification fails, tell the caller the details don't match our records. Never say which detail was wrong. Ask them to repeat all three details and call verify_tenant again.
6. If it fails a second time, tell the caller you can't verify them on the phone and call transfer_to_human.
