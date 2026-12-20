---
description: Monthly overview of a Penningz group (maandoverzicht)
argument-hint: "[month, e.g. oktober] [group name]"
---

Make a monthly overview of my Penningz group, for the month and group I named if I named them. Without a month, use the previous calendar month.

1. Call `list_groups`; ask which group if it isn't clear. If the selected group has `scope` set to `own_statement`, only offer the user's own `get_member_statement` without a member ID. Stop the group-wide workflow.
2. `summarize_transactions` with `groupBy: "category"` and `from`/`to` for that month: bank cash flow per category. Explain that internal expenses are outside this summary.
3. `get_group_overview`: the amount still "nog te verdelen" and the state of the bank connection.
4. `get_member_balances`: who owes the group most.
5. When the declaraties module is available, check `list_expense_claims` with `status: "pending"`. Follow `nextOffset` as `offset` until exhausted. Distinguish group-wide open items from the selected month.
6. Write the overview: total in and out, the top categories with amounts, what is still open (undivided transactions, pending declaraties if `list_expense_claims` shows any), and the members who should pay.

Change nothing. If there is open work, offer to start the `maandafsluiting` workflow. Answer in the language I write in.
