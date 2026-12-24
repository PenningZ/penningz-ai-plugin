---
name: groep-opzetten
description: Help a treasurer finish setting up an existing Penningz group. Use for 'groep instellen', 'leden uitnodigen', 'aanmeldingen goedkeuren', 'bank koppelen', 'beginsaldi invoeren' or a return to unfinished setup.
---

# Finish setting up an existing group

Read `get_setup_guide` for current steps. Use `about_penningz` for general questions. If a demo is available, label its data as fictional and use it only for demonstration. Creating a group is outside this connector.

1. Use `list_groups`. If asked to sign in, let the client handle it. Clarify which existing group the user means. Check `canWrite` and `modules`. Never infer capabilities from a jaarclub, dispuut or other group label. If the selected group has `scope` set to `own_statement`, only offer the user's own `get_member_statement` without a member ID. Stop the group-wide workflow.
2. Start with `get_setup_status` and follow its next step. If blocked, explain the limitation and stop. Check status again after each external step. A generated link alone does not establish completion.
3. For `link_bank_account`, check full bank sync access, ask for the bank and confirm before starting. The user completes consent at the bank. Use `renew_bank_connection` only for an existing renewable connection. Never ask for credentials, account numbers or card details.
4. Offer the invite link to the treasurer privately. Only call `invite_members` after confirming the exact addresses supplied by the user. Report any failed deliveries separately.
5. People who ask to join wait for a treasurer. Show the user `list_join_requests` and ask per person whether they know them: a name proves nothing. Call `approve_join_request` or `reject_join_request` only for the people the user confirmed, one per call. Approving gives access to the group's transactions and balances. Someone who claims an existing member also gets that member's balance and history. If the result says to link someone in Penningz, send the user there instead of approving.
6. For migration, read `get_opening_balances` first. Show the start date, account balances, member balances and pots. Explain that `set_opening_balances` replaces the table and require confirmation of the complete replacement. Ask for missing information, including any member mappings, rather than assuming zero.
7. If a change has an uncertain outcome, verify the current state before proceeding. Never resend invitations automatically. Summarize completed and outstanding steps separately.
