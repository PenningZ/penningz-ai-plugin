---
name: maandafsluiting
description: Close a month or period in a Penningz group, step by step. Use when a treasurer wants to get the books up to date, asks what still needs doing, wants to 'de maand afsluiten' or 'de boekhouding bijwerken', or prepares an update for the group.
---

# Closing the month in Penningz

Goal: every transaction divided, claims handled, the saldocontrole explained, and a short update the treasurer can send to the group. Work in this order and tell the user where you are. Ask before every change.

## 1. Where do we stand

1. `list_groups`, pick the group, check `canWrite`. Without it you can still report, but not change anything. If the selected group has `scope` set to `own_statement`, only offer the user's own `get_member_statement` without a member ID. Stop the group-wide workflow.
2. `get_group_overview`: bank accounts and their last sync, the amount "nog te verdelen", open activities.
3. If the connection is renewable, offer `renew_bank_connection`. Otherwise explain any missing sync coverage.

Check `modules` from `list_groups` before each optional step. Skip unavailable modules, report read-only data and require full access for new module-specific work. Never infer modules from the group type. Do not retry an uncertain change until verified.

## 2. Divide what is open

1. `list_transactions` with `onlyNotYetDivided: true` and the period (`from`, `to`).
2. Collect all pages using `nextOffset` as `offset` before making changes. Group them by kind (supermarket, rent, bar, trip). Where available, find a template with `list_templates`.
3. Propose the division with `preview_split_transactions` and show it. For each batch of up to 50 items, wait for confirmation. If the widget has already booked, do not repeat it. Otherwise pass the original items and returned `proposalId` to `split_transactions` with `dryRun: false`. Refresh and reconfirm stale proposals. Verify uncertain outcomes with `get_transaction`. Follow the `kosten-verdelen` skill: never guess who joined.
4. Transfers between the group's own accounts: mark them with `update_transactions` instead of dividing them.

## 3. Expense claims

`list_expense_claims` with `status: "pending"`. Collect every page before handling decisions and distinguish claims outside the requested period. Handle the relevant ones with the `declaraties-afhandelen` skill.

## 4. Activities and turflijsten

- `list_activities`: a pot with undivided costs on an activity that is over can be divided with `divide_activity` and settled with `close_activity` (see `sparen-voor-activiteit`).
- `list_tally_lists`: report pots with stock not yet charged. Settling a turflijst happens in Penningz, not here.

## 5. Saldocontrole

For treasurers, use `get_reconciliation`. Explain each part that is not 0 in plain words (see `saldocontrole-uitleggen`). Recheck the filtered open list from the first page. The reconciliation covers the entire group and may include other months. State any gaps in coverage.

## 6. The update for the group

- `summarize_transactions` with `groupBy: "category"` for the period: bank cash flow. Report approved claims and other internal costs separately if available. Do not present bank totals as all booked expenses.
- `get_member_balances`: who owes the group (negative) and who has credit (positive). Inactive members are marked.
- Write a short message in the group's language (usually Dutch), ready to paste into the group chat: total spent per category, total still owed and anything open. Keep individual payment reminders separate unless the user specifically requests a shared list. No IBANs, no e-mail addresses.
