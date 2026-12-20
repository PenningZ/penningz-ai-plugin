---
description: Who owes the group money, and how much (wie moet nog betalen)
argument-hint: "[group name]"
---

Show who still owes money to my Penningz group, the one I named if I named one.

1. Call `list_groups`. If I'm in several groups and didn't name one, ask which one. If the selected group has `scope` set to `own_statement`, only offer the user's own `get_member_statement` without a member ID. Stop the group-wide workflow.
2. Call `get_member_balances`. If asked about a particular cohort, use `entryYear` only when available. Ask for clarification when years are missing. Never derive them from names or group type.
3. List the members with a negative balance, largest debt first, with the amount in euros (12,50 euro). Leave out inactive members unless they owe money; mark them if so.
4. Add one line with the total owed and one with the total credit of members with a positive balance.
5. Offer a short, friendly message I can paste into the group chat. No IBANs or e-mail addresses.

Answer in the language I write in.
