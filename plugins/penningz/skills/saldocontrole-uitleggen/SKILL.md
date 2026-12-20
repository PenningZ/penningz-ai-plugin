---
name: saldocontrole-uitleggen
description: Explain why the money on a Penningz group's bank accounts differs from the sum of the member balances (the 'saldocontrole'), and fix what can be fixed. Use when a treasurer asks why the numbers don't match, 'waarom klopt het saldo niet', or about the saldocontrole.
---

# Explaining the saldocontrole

The bank holds the group's money. Members' balances say who owes what. The two differ for known reasons, and Penningz splits the difference into named parts that add up exactly.

## Steps

1. Call list_groups and pick the group. The saldocontrole is for treasurers only. If the selected group has `scope` set to `own_statement`, only offer the user's own `get_member_statement` without a member ID. Stop the group-wide workflow.
2. Call `get_reconciliation` with `groupId` only: the totals and every part with its amount and count.
3. For each part that is not 0, explain it in one plain sentence. For detail, pass its `difference` key, except for transfers where only a total is available. The list is limited to 100 rows. Disclose truncation.

## The parts

- **undistributed**: bank transactions not divided yet, or only partly. Divide them with the kosten-verdelen skill.
- **overDistributed**: transactions divided for more than their amount, or the wrong way round. Check and fix their splits with get_transaction and update_split.
- **pots**: money on activity and turflijst pots not divided over members yet. Normal while an activity runs; divide it when it is done.
- **startBalances**: bank balance on the start date minus the members' opening balances. It is 0 when the opening balances match the bank; otherwise fix them in Penningz.
- **transfers**: transfers between own accounts that don't cancel out, for example an account that isn't linked. Link the other account in Penningz, or mark the transfer.
- **noAccount**, **entryWithoutTransaction**, **entryOnTransfer** and **unbalancedEntry**: old data that can no longer arise. Mention it; fixing it is done in Penningz or by Penningz support.

Check `canWrite` and `modules` before offering changes. Show a specific correction and wait for confirmation. Verify any uncertain outcome before retrying.

## Tone

Many treasurers took over messy books. Be calm and concrete: "84,20 euro is nog niet verdeeld, dat zijn 6 transacties. Zal ik een voorstel maken?" Offer to fix the parts you can fix here, and point to the Penningz app for the rest.
