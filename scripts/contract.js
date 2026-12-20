import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Run inside the frontend workspace so Bun uses that checkout's aliases and dependencies.
const extract = `
  import { mock } from 'bun:test'
  mock.module('server-only', () => ({}))
  mock.module('@penningz/mcp-widgets/html', () => ({ WIDGET_HTML: {} }))
  const { registerConnectorTools } = await import('@/lib/connector/server')
  const { PUBLIC_TOOLS } = await import('@/lib/connector/signIn')
  const catalog = {}
  function fields(schema, prefix = '', result = {}) {
    for (const [key, field] of Object.entries(schema.properties ?? {})) {
      const path = prefix + key
      result[path] = field.enum ?? field.type ?? 'union'
      fields(field.items ?? field, path + '.', result)
    }
    return result
  }
  registerConnectorTools({
    registerResource() {},
    registerTool(name, { inputSchema, annotations }) {
      if (catalog[name]) throw Error('Duplicate tool ' + name)
      const input = inputSchema.toJSONSchema({ io: 'input' })
      const access = annotations.readOnlyHint ? PUBLIC_TOOLS.has(name) ? 'public' : 'read' : 'write'
      catalog[name] = { access, required: input.required ?? [], fields: fields(input) }
    }
  })
  console.log(JSON.stringify(catalog))
`

const cwd = resolve(process.env.FRONTEND ?? '../penningz-frontend', 'apps/web')
const { stdout, exitCode } = Bun.spawnSync([process.execPath, '-e', extract], { cwd, stderr: 'inherit' })
if (exitCode !== 0) process.exit(exitCode)
const catalog = JSON.parse(stdout.toString())
const serialized = '{\n' + Object.keys(catalog).sort().map(name =>
  '  ' + JSON.stringify(name) + ': ' + JSON.stringify(catalog[name])
).join(',\n') + '\n}\n'
const path = 'tests/connector.json'
if (process.argv.includes('--write')) await Bun.write(path, serialized)
else if (serialized !== readFileSync(path, 'utf8')) throw Error('Connector changed. Review bun scripts/contract.js --write and update workflows.')
