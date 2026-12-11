---
name: Repair ticket status
type: free_form
trigger: The verified tenant asks about the status of a repair or an open ticket.
visibility: is_verified == true
---
1. Call get_ticket_status for the tenant's unit.
2. Tell the caller the status and the next step in one or two sentences.
