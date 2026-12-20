# PenningZ AI plugin

The official PenningZ plugin for Claude and ChatGPT. [PenningZ](https://www.penningz.nl) is the shared bookkeeping app for Dutch student groups and clubs. This repository holds the skills that teach an AI assistant how a treasurer works in PenningZ, on top of the PenningZ MCP server at `https://www.penningz.nl/mcp`.

- **MCP server reference** (endpoint, sign-in, access, every tool): [docs/mcp-server.md](docs/mcp-server.md)
- **The plugin** (skills and commands): [plugins/penningz](plugins/penningz/README.md)
- **For agents:** [www.penningz.nl/llms.txt](https://www.penningz.nl/llms.txt)

## Connect PenningZ

You need a PenningZ account and a group. Sign up at [penningz.nl/registreren](https://www.penningz.nl/registreren).

Every client uses the same server URL:

```
https://www.penningz.nl/mcp
```

Use the `www` host: the apex redirect drops the `Authorization` header. After you add the server, the client opens penningz.nl. Sign in with your PenningZ account and approve the client.

| Client | Status |
|---|---|
| Claude (web, desktop, mobile) | Works |
| Claude Code | Works |
| ChatGPT | Works, still being tested |
| Codex CLI, Gemini CLI and other local clients | Should work: they sign in through a localhost redirect, which the server accepts. Not tested end to end by us yet. |

### Claude (web, desktop, mobile)

[Add PenningZ to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Penningz&connectorUrl=https%3A%2F%2Fwww.penningz.nl%2Fmcp) opens the "add custom connector" dialog with the name and URL filled in. Click **Add**, then **Connect** next to Penningz. It works with a free Claude account, and the connector then also works in the Claude mobile app.

To add the plugin's skills too, before it is listed in the Claude directory: zip `plugins/penningz` and upload it under **Customize > Plugins**.

### Claude Code

The plugin, with the connector, skills and slash commands:

```
/plugin marketplace add PenningZ/penningz-ai-plugin
/plugin install penningz@penningz
```

Only the connector:

```bash
claude mcp add --transport http --scope user penningz https://www.penningz.nl/mcp
```

Then run `/mcp` in Claude Code, pick `penningz` and sign in in the browser.

### ChatGPT

1. Go to [chatgpt.com/plugins](https://chatgpt.com/plugins), click **+** and then **Add custom MCP server**.
2. Name it `Penningz` and enter the server URL above as **Server URL**.
3. Choose **OAuth** as authentication. ChatGPT registers itself; no client id is needed.
4. Confirm with **I understand and want to continue**, then **Create as a plugin**.
5. Install the plugin, start a new chat, type `@` and pick Penningz. Sign in when ChatGPT asks.

OpenAI allows custom MCP servers on Business, Enterprise and Edu, on the web only; on Pro they can only read. In a Business workspace an admin adds the plugin. Developer mode is not needed. See OpenAI's [Connecting custom MCP servers in ChatGPT](https://help.openai.com/en/articles/12584461).

### Codex

```bash
codex mcp add penningz --url https://www.penningz.nl/mcp
codex mcp login penningz
```

Or add it to `~/.codex/config.toml` and then run `codex mcp login penningz`:

```toml
[mcp_servers.penningz]
url = "https://www.penningz.nl/mcp"
```

### Gemini CLI

```bash
gemini mcp add --transport http --scope user penningz https://www.penningz.nl/mcp
```

Then run `/mcp auth penningz` in Gemini CLI.

### Other MCP clients

Add a remote server with Streamable HTTP transport and OAuth (dynamic client registration). Most clients take a JSON entry like this one. The key for the URL differs per client, so check its docs:

```json
{
  "mcpServers": {
    "penningz": {
      "type": "http",
      "url": "https://www.penningz.nl/mcp"
    }
  }
}
```

Signing in works when the client's OAuth redirect is a localhost address. Clients that send the user back to their own website or to an app scheme are refused for now ([why](docs/mcp-server.md#signing-in)). Mail info@penningz.nl if you want yours added.

## What your AI can and cannot do

It reads the groups you are a member of. It changes things (divide transactions, categories, activities, expense claims) only when you are a treasurer and your group allows changes through connected apps in its settings. It never transfers money or offers a directory of member contact details. Invitations use the addresses you supply. Every change is logged in PenningZ. Details: [What a token can reach](docs/mcp-server.md#what-a-token-can-reach).

## Layout

```
.claude-plugin/marketplace.json   This repo is also a Claude Code marketplace
plugins/penningz/                 The Claude plugin (submitted to the Claude directory)
  .claude-plugin/plugin.json
  .mcp.json                       Points at the PenningZ MCP server
  skills/                         Treasurer workflows, shared with ChatGPT
  commands/                       Slash commands
chatgpt/                          ChatGPT manifest, mcp.json and icons
scripts/build-chatgpt.sh          Builds dist/penningz-chatgpt.zip from chatgpt/ + the shared skills
docs/mcp-server.md                The MCP server reference
```

## Develop

```bash
claude plugin validate ./plugins/penningz   # structure checks
claude --plugin-dir ./plugins/penningz      # try it in Claude Code
./scripts/build-chatgpt.sh                  # ChatGPT ZIP in dist/
```

Raise `version` in both `plugins/penningz/.claude-plugin/plugin.json` and `chatgpt/plugin.json` on every release; the build script refuses a mismatch. Skills name the server's tools exactly, so a renamed tool needs a skill change in the same release, and an added or renamed tool also updates [docs/mcp-server.md](docs/mcp-server.md).

## Connector compatibility

CI runs `bun test` against the checked-in application tool contract and compares the built ChatGPT ZIP with the shared skills and assets. It needs no production account, network access to the MCP endpoint or access to the private frontend repository.

Before releasing, install the locked dependencies in a sibling `penningz-frontend` checkout at the intended server revision. From this repository run `bun scripts/contract.js` to compare its registered tools with the snapshot. Set `FRONTEND` to override the checkout path. For a deliberate change run `bun scripts/contract.js --write`, review the diff, update this reference and the workflows, then run `bun test`. The snapshot tracks tool names, access, required top-level inputs, field paths and simple enums. Runtime authorization and conditional inputs still require server tests.

## License

MIT
