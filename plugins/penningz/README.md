# Penningz for Claude

Penningz is the shared bookkeeping app for Dutch student groups and clubs: jaarclubs, disputen, studentenhuizen and commissies. The group's bank account is linked, every transaction is divided over the members, and everyone sees what they owe.

This plugin teaches Claude how a treasurer ("penningmeester") works in Penningz. It uses the Penningz connector and adds workflows on top of its tools.

## Skills

- **groep-opzetten**: Finish setting up an existing group, including bank connection, invitations and opening balances.
- **maandafsluiting**: Close the month: divide open transactions, handle claims, check the saldocontrole and write an update for the group.
- **kosten-verdelen**: Divide one or many bank transactions over members, activities or savings, with templates and a proposal before anything is booked.
- **declaraties-afhandelen**: Review expense claims against their receipts, then approve or reject them.
- **saldocontrole-uitleggen**: Explain why the bank and the member balances differ, part by part.
- **sparen-voor-activiteit**: Run an activity: savings plans, costs, dividing the pot and settling.
- **overdracht-penningmeester**: A handover document for a new treasurer.

## Commands

- `/penningz:wie-moet-betalen`: who owes the group money
- `/penningz:maandoverzicht`: a monthly overview

## Getting started

Install in Claude Code with this command.

```
/plugin install penningz --marketplace PenningZ/penningz-ai-plugin
```

You need a Penningz account and a group. Connect the Penningz connector when Claude asks: you sign in with your Penningz account and approve access. Then ask something like "Wat sta ik?" or "Verdeel de boodschappen van deze week over het huis". Penningz works in other AI apps too: see https://www.penningz.nl/ai-assistent.

Claude can read your groups. It can only change things (divide transactions, categories, activities, expense claims) when you are a treasurer and your group allows changes through connected apps in its settings. Claude never transfers money or offers a directory of member contact details. Invitations use the addresses you supply. Every change is logged in Penningz.

## What the connector's tools can do

Besides reading, the Penningz connector has tools that change your group's bookkeeping or finish setting up an existing group. Confirm the proposed action before proceeding.

- **Delete or replace.** `delete_split` removes how a transaction was divided, so its amount is undivided again. `delete_category` deletes a category and `delete_expense_claim` deletes an expense claim that is not approved, with its receipt; these two cannot be undone. `reject_join_request` refuses someone who asked to join; they can ask again. `set_opening_balances` replaces a group's opening balances with the table you approve.
- **Send emails and notifications.** `invite_members` emails an invite to join your group, in your name, to the addresses you give (at most 20 at a time and 50 a day per group). `submit_expense_claim` notifies the other treasurers when a new claim waits for them. `approve_expense_claim` and `reject_expense_claim` notify the member who made the claim. `approve_join_request` emails the person who may join. `update_expense_claim` on a rejected claim makes it wait again and notifies the treasurers. Notifications go only to members of your own group, through Penningz.
- **Change access.** `link_bank_account` and `renew_bank_connection` give you a link to connect or renew the group's bank account at your bank; complete consent at the bank yourself. People you invite only join after a treasurer approves them. `approve_join_request` does that from the chat: that person can then see the group's transactions and balances.

Other write tools divide transactions, set categories, manage activities, savings plans and templates, and approve or undo expense claims; each is booked and logged in Penningz, and most can be undone there. No tool transfers money, adds or deletes bank transactions, or removes members from a group.

Without signing in, `about_penningz`, `get_setup_guide` and `get_help` explain Penningz, and the read tools can show a demo group with made-up data.

The privacy policy, terms and support contact are linked from the plugin's homepage.

## License

MIT, see [LICENSE](LICENSE).
