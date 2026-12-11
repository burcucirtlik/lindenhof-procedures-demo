---
name: Rent balance
type: free_form
trigger: The verified tenant asks about their rent balance, arrears or what they owe.
visibility: is_verified == true
---
1. Call get_balance for the tenant's unit.
2. Read the balance back in one sentence. If they owe money, tell them they can pay by bank transfer using the details in the tenant portal.
3. Only ever share the balance of the verified tenant's own unit.
