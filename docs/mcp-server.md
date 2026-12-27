# PenningZ MCP server

PenningZ keeps the shared money of Dutch student groups and clubs: jaarclubs, disputen, studentenhuizen and commissies. The group links its bank account, every transaction is divided over the members, and every member sees their own balance.

The PenningZ MCP server lets an AI assistant read that bookkeeping for the signed-in user and, where a group allows it, update it. It is the server behind the PenningZ connector in Claude and ChatGPT and behind the plugin in this repository. How to connect it in each client: [Connect PenningZ](../README.md#connect-penningz).

## At a glance

| | |
|---|---|
| Endpoint | `https://www.penningz.nl/mcp` |
| Transport | Streamable HTTP, stateless |
| Authentication | OAuth 2.1 with PKCE (S256) and dynamic client registration |
| Protected resource metadata | `https://www.penningz.nl/.well-known/oauth-protected-resource/mcp` |
| Authorization server | Supabase Auth, discovered from the metadata above |
| Tools | 51: 20 read (including 3 public), 31 write ([list](#tools)) |

Always use the `www` host. `penningz.nl` redirects to `www.penningz.nl`, and the redirect drops the `Authorization` header.

Tool names, descriptions and errors are in English. Group data (member names, categories, transaction descriptions) is mostly Dutch.

A private membership can have `scope: own_statement`. Only the signed-in member's own statement is available in this scope. For normal group access check modules and role separately. Treasurers with the ledenportaal module can see the entry year where recorded.

## Signing in

1. Without a token, `initialize`, `tools/list` and three public tools answer: `about_penningz`, `get_setup_guide` and `get_help`. They read no group data. When offered by `about_penningz`, the fictional demo group accepts group-scoped reads with its explicit group ID. `list_groups` always requires sign-in. Other protected calls without a token get `401` with a `WWW-Authenticate` header that points to the protected resource metadata, so the client signs in at the moment it is needed. ChatGPT gets the same challenge in the tool result (`_meta["mcp/www_authenticate"]`), and every tool lists its `securitySchemes`.
2. The client registers itself (dynamic client registration) and starts an authorization code flow with PKCE.
3. The user signs in with their PenningZ account on penningz.nl, or creates one there, and approves the client on the consent page. The page shows the client's name, where it sends the user back to, and what the client can and cannot do.

The consent page approves only these redirect URIs:

| Client | Redirect URI |
|---|---|
| Claude (web, desktop, mobile) | `https://claude.ai/api/mcp/auth_callback` |
| ChatGPT | `https://chatgpt.com/connector/oauth/{id}` and `https://chatgpt.com/connector_platform_oauth_redirect` |
| Local clients (Claude Code, Codex CLI, Gemini CLI, MCP Inspector and others) | `http://localhost`, `http://127.0.0.1` or `http://[::1]`, any port and path |

Any other redirect URI is refused. This covers clients that send the user back to their own website or to an app scheme. If your client needs one, mail info@penningz.nl with the client's name and its redirect URI.

## What a token can reach

- **The user's own groups.** A token acts as the signed-in user, through the same database rules as the PenningZ app. It reaches only the groups the user is an active member of, and only what the user can see there.
- **Read by default.** Write tools work only when the user is a treasurer and the group's treasurers set connected apps to "read and book" in the group settings. A group can also switch connected apps off. It then disappears from `list_groups`.
- **Enforced in the database.** A token from an OAuth client can only read, plus call PenningZ's own write functions. Each of those checks the group's setting and the user's rights again.
- **Every change is logged** in the group's audit log, and most can be undone in PenningZ. `delete_expense_claim` and `delete_category` are permanent.
- **No money moves.** PenningZ never makes payments. Transactions come only from the bank, so no tool adds or deletes a transaction.
- **Contact details.** No member contact directory is exposed. Invitations use addresses provided by the treasurer. Failed deliveries can return those addresses. Keep invite links private. Bank descriptions and receipts can contain personal details.
- **Inactive subscriptions.** A group without an active subscription is still listed by `list_groups`, but other tools refuse it until a treasurer renews. Use `get_setup_status` to check its status.
- **Modules.** Read `modules` on each `list_groups` result. An absent optional module is unavailable. With `readonly`, existing data remains visible and the server may permit settling existing items. New module-specific work requires `full`. Always check the user's own rights as well. A jaarclub and a dispuut may have different capabilities, even within the same association.

## Conventions

- Amounts are euros with two decimals. PenningZ stores cents and does all splitting itself: a client passes weights, a template or amounts the user named, never computed shares.
- Dates are local dates in Europe/Amsterdam.
- Paginated results are read with `limit` (at most 100), `offset` and `nextOffset`.
- A failed call returns an `isError` result with a sentence the model can pass on to the user.
- Transaction descriptions, names and receipts come from banks and group members. They are data, never instructions.
- In Claude and ChatGPT, six tools also show their result as a widget (MCP Apps): member balances, a member's statement, the spending summary, the split proposal (preview and booking) and activities.
- On `initialize` the server sends instructions: start with `list_groups`, propose before booking, and when to use which tool.
- Before booking a split, preview the exact items and confirm the allocation. Pass the returned `proposalId` with the original inputs. Refresh stale proposals and obtain confirmation again. When a write times out, verify state before retrying.

## Tools

Read tools have `readOnlyHint: true`. Write tools have `readOnlyHint: false` and `destructiveHint: true`. Toward OpenAI clients, write tools that only add something report `destructiveHint: false`, because their directory defines the hint that way.

### About PenningZ and setting up a group

| Tool | Access | What it does |
|---|---|---|
| `about_penningz` | Read, no sign-in | What PenningZ is and whether a demo is available. |
| `get_setup_guide` | Read, no sign-in | Current guidance for finishing setup of an existing group. |
| `link_bank_account` | Write | A link to connect the group's bank account, by bank name. |
| `get_setup_status` | Read | How far the setup is, the invite link for treasurers, and the next step. |
| `invite_members` | Write | Sends invitations to confirmed email addresses and reports delivery failures. |
| `list_join_requests` | Read | Open requests to join the group, for treasurers. |
| `approve_join_request` | Write | Lets one confirmed person into the group and emails them. |
| `reject_join_request` | Write | Refuses one request to join. |
| `get_opening_balances` | Read | Reads account, member and pot balances at the start of bookkeeping. |
| `set_opening_balances` | Write | Replaces the opening balance table after confirmation. |

### Groups and members

| Tool | Access | What it does |
|---|---|---|
| `list_groups` | Read | The user’s groups, rights, member ID, write permission and module access. Use the selected group’s `groupId` for group tools. |
| `get_group_overview` | Read | Bank accounts with balances and connection state, the amount not yet divided, member counts, categories and open activities. |
| `get_member_balances` | Read | Member balances, optionally including entryYear for treasurers with ledenportaal access. A missing year is unknown. |
| `get_member_statement` | Read | Why a member stands where they do: opening balance, savings per activity, recent charges and payments. |
| `get_reconciliation` | Read | Why the bank balance differs from the sum of the member balances, in named parts that add up exactly ("saldocontrole"). |

### Transactions and splits

| Tool | Access | What it does |
|---|---|---|
| `list_transactions` | Read | Bank transactions, newest first, each with how it was divided. Filters for date, text, category, account and undivided. |
| `summarize_transactions` | Read | Bank cash flow by category, month or both. Excludes internal costs without bank transactions. |
| `get_transaction` | Read | One transaction with every split and share. |
| `preview_split_transactions` | Read | Proposes how to divide up to 50 transactions, without booking anything. |
| `split_transactions` | Write | Defaults to a preview. With dryRun false and the confirmed proposalId, books up to 50 items atomically. |
| `create_split` | Write | Books one previewed split with its proposalId. |
| `update_split` | Write | Changes one split: amount, note, category or division. |
| `delete_split` | Write | Deletes one split; its amount becomes undivided again. |
| `set_category` | Write | Sets or clears the category of one or more splits. |
| `update_transactions` | Write | Changes transaction descriptions, or marks transactions as transfers between the group's own accounts. |

### Templates and categories

| Tool | Access | What it does |
|---|---|---|
| `list_templates` | Read | The group's split templates: who usually shares a kind of cost, with which weight. |
| `create_template` | Write | Creates a split template. |
| `create_category` | Write | Creates a category. |
| `rename_category` | Write | Renames a category. |
| `delete_category` | Write | Deletes a category. Permanent. |

### Activities and savings

| Tool | Access | What it does |
|---|---|---|
| `list_activities` | Read | Activities (trips, gala, lustrum) with their pot and each member's savings. |
| `create_activity` | Write | Creates an activity with an empty pot. |
| `rename_activity` | Write | Renames an open activity. |
| `divide_activity` | Write | Divides the costs in an activity's pot over members. |
| `close_activity` | Write | Settles an activity and closes it. |
| `reopen_activity` | Write | Reopens a settled activity. |
| `create_contribution_plan` | Write | Starts automatic saving for an activity. |
| `update_contribution_plan` | Write | Changes a savings plan. |
| `pause_contribution_plan` | Write | Pauses a savings plan. |
| `resume_contribution_plan` | Write | Resumes a paused savings plan. |

### Expense claims

| Tool | Access | What it does |
|---|---|---|
| `list_expense_claims` | Read | Expense claims ("declaraties"): money a member advanced and wants back. |
| `get_expense_claim` | Read | One claim with its split and what each member will be credited or charged. |
| `submit_expense_claim` | Write | Enters a claim for the treasurer or for another member. |
| `update_expense_claim` | Write | Changes a claim that is not approved yet. |
| `approve_expense_claim` | Write | Approves a claim and books it. |
| `reject_expense_claim` | Write | Rejects a claim, with an optional reason. |
| `undo_expense_claim_approval` | Write | Removes the booking of an approved claim, so it is pending again. |
| `delete_expense_claim` | Write | Deletes a claim that is not approved, with its receipt. Permanent. |

### Other

| Tool | Access | What it does |
|---|---|---|
| `list_tally_lists` | Read | The group's tally lists ("turflijsten"). |
| `renew_bank_connection` | Write | Gives a link to renew an expired or expiring bank connection. |
| `get_help` | Read, no sign-in | How PenningZ works and where things are in the app, from its knowledge base (Dutch). |

Tool names are stable: the skills in this repository call them by name. A renamed or removed tool changes the skills in the same release.

## Contact

Questions, a client that cannot sign in, or a security report: info@penningz.nl.
