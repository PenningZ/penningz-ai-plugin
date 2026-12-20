import { expect, test } from 'bun:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import tools from './connector.json'

const root = 'plugins/penningz'
const read = path => readFileSync(path, 'utf8')
const json = path => JSON.parse(read(path))
const openai = json('chatgpt/plugin.json')
const extension = openai.extensions['com.openai']
const skills = Object.fromEntries(readdirSync(root + '/skills', { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(({name}) => [name, read(root + '/skills/' + name + '/SKILL.md')]))
const commands = readdirSync(root + '/commands').filter(file => file.endsWith('.md'))

test('Claude and ChatGPT ship the same release and endpoint', () => {
  const claude = json(root + '/.claude-plugin/plugin.json')
  expect(claude.version).toBe(openai.version)
  expect(openai.version).toMatch(/^\d+\.\d+\.\d+$/)
  expect(claude.name).toBe(openai.name)
  for (const manifest of ['chatgpt/mcp.json', root + '/.mcp.json']) {
    expect(json(manifest).mcpServers.penningz.url).toBe('https://www.penningz.nl/mcp')
  }
  for (const key of ['logo', 'composerIcon']) {
    expect(existsSync('chatgpt/' + extension.interface[key])).toBe(true)
  }
  expect(extension.review.commerce).toBe(false)
  expect(tools).not.toHaveProperty('create_checkout_link')
  expect(tools).not.toHaveProperty('create_group')
  expect(tools.list_groups.access).toBe('read')
  expect(Object.keys(tools).filter(name => tools[name].access === 'public')).toEqual(['about_penningz', 'get_help', 'get_setup_guide'])
  for (const scenario of extension.review.test_cases.positive) {
    for (const tool of scenario.tools_triggered.split(/,\s*/)) expect(tools[tool]?.access).toMatch(/^(public|read)$/)
  }
})

test('tool reference is complete and reports the registered access', () => {
  const doc = read('docs/mcp-server.md')
  const rows = [...doc.matchAll(/^\| `(\w+)` \| (Read, no sign-in|Read|Write) \|/gm)]
  expect(rows.map(row => row[1]).sort()).toEqual(Object.keys(tools).sort())
  for (const [, name, access] of rows) {
    expect(tools[name].access).toBe(access === 'Read, no sign-in' ? 'public' : access.toLowerCase())
  }
  const total = rows.length
  const writes = rows.filter(row => row[2] === 'Write').length
  const publicTools = rows.filter(row => row[2] === 'Read, no sign-in').length
  expect(doc).toContain(total + ': ' + (total - writes) + ' read (including ' + publicTools + ' public), ' + writes + ' write')
})

test('skill metadata, cross references and commands', () => {
  const readme = read(root + '/README.md')
  expect(Object.keys(skills)).toHaveLength(7)
  expect(commands).toHaveLength(2)
  for (const [name, body] of Object.entries(skills)) {
    expect(body).toContain('own_statement')
    expect(body.startsWith('---\nname: ' + name + '\ndescription: ')).toBe(true)
    expect(readme).toContain('**' + name + '**')
    for (const [, other] of body.matchAll(/`([a-z]+(?:-[a-z]+)+)` skill/g)) expect(skills).toHaveProperty(other)
  }
})

function checkWorkflow(source) {
  expect(source).not.toMatch(/\b(create_checkout_link|create_group|request_feature|send_feedback)\b/)
  for (const line of source.split('\n')) {
    let current
    for (const [token] of line.matchAll(/\b[a-z]+(?:_[a-z]+)+\b|`\w+: [^`]+`/g)) {
      if (!token.startsWith('`')) {
        if (token === 'own_statement') continue
        if (!Object.hasOwn(tools, token)) throw Error('Unknown tool: ' + token)
        current = token
        continue
      }
      const [key, literal] = token.slice(1, -1).split(': ')
      if (key === 'canWrite') continue
      const value = JSON.parse(literal)
      const path = current === 'update_transactions' ? 'transactions.' + key : key
      const field = tools[current]?.fields[path]
      if (Array.isArray(field) ? !field.includes(value) : field !== typeof value) {
        throw Error('Invalid example for ' + current + ': ' + token)
      }
    }
  }
}

for (const [name, text] of Object.entries(skills)) test(name, () => checkWorkflow(text))
for (const command of commands) test(command, () => checkWorkflow(read(root + '/commands/' + command)))

test('reject invalid tool names, argument names and enum examples', () => {
  expect(() => checkWorkflow('create_checkout_link')).toThrow()
  expect(() => checkWorkflow('missing_tool')).toThrow()
  expect(() => checkWorkflow('list_transactions `wrong: true`')).toThrow()
  expect(() => checkWorkflow('summarize_transactions `groupBy: "daily"`')).toThrow()
})

test('approval and pagination instructions stay paired with the server contract', () => {
  expect(tools.create_split.required).toContain('proposalId')
  expect(tools.split_transactions.fields.proposalId).toBe('string')
  for (const name of ['kosten-verdelen', 'maandafsluiting']) {
    expect(skills[name]).toMatch(/preview_split_transactions[\s\S]*confirm[\s\S]*proposalId[\s\S]*dryRun: false/i)
    expect(skills[name]).toContain('nextOffset')
  }
  expect(skills['declaraties-afhandelen']).toContain('nextOffset')
  expect(skills['kosten-verdelen']).toContain('entryYear')
})
