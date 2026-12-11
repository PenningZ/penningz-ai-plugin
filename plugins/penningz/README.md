# Penningz for Claude

Penningz is the shared bookkeeping app for Dutch student groups and clubs: jaarclubs, disputen, studentenhuizen and commissies. The group's bank account is linked, every transaction is divided over the members, and everyone sees what they owe.

This plugin teaches Claude how a treasurer ("penningmeester") works in Penningz. It uses the Penningz connector and adds workflows on top of its tools.

## Skills

| Skill | What it does |
|---|---|
| `maandafsluiting` | Close the month: divide open transactions, handle claims, check the saldocontrole and write an update for the group |
| `kosten-verdelen` | Divide one or many bank transactions over members, activities or savings, with templates and a proposal before anything is booked |
| `declaraties-afhandelen` | Review expense claims against their receipts, then approve or reject them |
| `saldocontrole-uitleggen` | Explain why the bank and the member balances differ, part by part |
| `sparen-voor-activiteit` | Run an activity: savings plans, costs, dividing the pot and settling |
| `overdracht-penningmeester` | A handover document for a new treasurer |

## Commands

- `/penningz:wie-moet-betalen`: who owes the group money
- `/penningz:maandoverzicht`: a monthly overview

## Getting started

You need a Penningz account and a group. Connect the Penningz connector when Claude asks: you sign in with your Penningz account and approve access. Then ask something like "Wat sta ik?" or "Verdeel de boodschappen van deze week over het huis". How to connect other apps is in the README at the root of this repository.

Claude can read your groups. It can only change things (divide transactions, categories, activities, expense claims) when you are a treasurer and your group allows changes through connected apps in its settings. Claude never transfers money and never sees IBANs or e-mail addresses of other members. Every change is logged in Penningz.

The privacy policy, terms and support contact are linked from the plugin's homepage.

## License

MIT, see [LICENSE](LICENSE).
