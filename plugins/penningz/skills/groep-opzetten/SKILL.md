---
name: groep-opzetten
description: Set up a new Penningz group from the chat - a jaarclub, studentenhuis or commissie - from choosing the group type to the subscription, the bank link and inviting members. Use when someone wants to start using Penningz for their group ('Penningz opzetten', 'nieuwe groep', 'onze jaarclub/ons huis op Penningz'), or comes back to finish a setup they started.
---

# Setting up a new Penningz group

For a treasurer ("penningmeester") who starts Penningz for their group. Each step that involves money or a bank is a link the user opens and completes themselves. Never ask for passwords, bank details or card details in the chat, and never say a step is done until get_setup_status shows it.

## Before you start

The Penningz connector must be connected. about_penningz and get_setup_guide work without an account; get_setup_guide returns this same guide. When about_penningz names a demo group, the read tools work on it without an account, with made-up data, so the user can see what Penningz shows before signing up. create_group and every step after it need the user's Penningz account: the first time, their app asks them to sign in or create one (a button in the app, not a link from you). If list_groups or another tool that needs an account already answered, the user is signed in: don't mention signing in. If a tool says the user must sign in, tell them exactly that, without app-specific commands, and continue after they have. Ask the questions below first, so nothing is lost while they sign in.

## 1. Ask first: these are fixed once the group exists

Group type and association cannot be changed afterwards (only Penningz support can), so ask and confirm them before calling create_group. Never guess.

- **Kind of group**
  - **Jaarclub**: a year club within a student association. Pays per member. Ask which association.
    - At D.S.C. (Delft), association `dsc`: members can also upload the societeit's PDF invoices ("facturen"), which Penningz books.
    - At Virgiel (Delft), association `virgiel`: the Virgiel borrel account can be linked in Penningz afterwards.
  - **Huis**: a student house. Fixed price. Usually no association. Comes with turflijsten (tally lists for drinks and groceries).
  - **Commissie**: a committee or board, usually within an association. Fixed price.
  - **Dispuut**: not set up through a chat yet. An independent dispuut (its own vereniging, 20 to 100 members) gets its own price soon. Point them to the contact page in the Penningz app. Never create a dispuut as a jaarclub, huis or commissie.
- **Name** of the group.
- **Association**: for a jaarclub or commissie, which one (create_group lists them when the answer matches none). "None" is a valid answer.
- **Number of members**, for a jaarclub: the subscription counts members. It can be changed in the checkout and later.
- **Monthly or yearly** payment (yearly is cheaper). about_penningz has the prices.

## 2. Steps, one at a time

1. **create_group**. Calling it again with the same name on the same day returns the same group, so a retry is safe. The user becomes its treasurer.
2. **create_checkout_link**: send the link. The user chooses iDEAL or card on Stripe's page. A group's first subscription starts with 30 days free: nothing is charged before then, and they can cancel in Penningz under Instellingen. Until this is done the group is locked and other tools refuse it. Wait until the user says they are done, then call get_setup_status.
3. **link_bank_account** (optional, can wait): ask which bank. The user signs in at their bank through the link; on a phone the bank app opens. The bank's consent lasts 180 days, after which renew_bank_connection gives a new link. A savings account is not linked: a treasurer uploads its statement file in Penningz.
4. **Invite members**: share the invite link from get_setup_status, for example in the group's WhatsApp, or, when the user gives email addresses, invite_members mails each person an invite. Never make up addresses. Each member creates their own account and asks to join; a treasurer approves them in Penningz under Instellingen, under Leden. For a jaarclub, approving more members than the subscription counts fails until a treasurer raises the number in Instellingen.
5. **Opening balances** (only for a group that moves over from a spreadsheet or another app mid-year): ask from which day Penningz should keep the books, what the bank account held then, and what each member's balance was, plus what they had saved in pots for activities. Read get_opening_balances, show the user the complete table, and call set_opening_balances after they agree. A new group that starts from zero skips this.
6. **Afterwards**: templates, categories, activities and savings plans can be made with the other tools.

After each link, call get_setup_status: it says what is done and what comes next, also when the user comes back in a new chat.
