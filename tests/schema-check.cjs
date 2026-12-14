const path = require('node:path')
const { pathToFileURL } = require('node:url')

async function main() {
  const plugin = await import(pathToFileURL(path.join(__dirname, '..', 'index.js')).href)
  const captured = []
  const ctx = {
    effect(fn) { return fn() },
    webServer: { register() { return () => {} } },
    tools: { register(tool) { captured.push(tool); return () => {} } },
    agents: { get() { return undefined } },
    workingDirectory: { get() { return process.cwd() } },
  }
  plugin.apply(ctx, { dataDir: path.join(__dirname, '..', '.tmp-schema') })
  const tool = captured[0]
  const toolsMod = await import(pathToFileURL(path.join(
    process.env.DSH_INSTALL_DIR, '..', '..', '@deepseek-ai', 'dsh-tools', 'lib', 'index.js',
  )).href)
  toolsMod.assertSupportedJsonSchema(tool.parameters)
  toolsMod.assertSupportedJsonSchema(tool.output.schema)
  const violations = toolsMod.validateJsonSchemaValue(tool.parameters, {
    action: 'update',
    id: 'n_1',
    patchJson: '{"fill":"#ff7429"}',
  }, '')
  if (violations.length) throw new Error(violations.join('; '))
  console.log('parameters valid')
  console.log(JSON.stringify(tool.parameters, null, 2))
}

main().catch((error) => { console.error(error); process.exit(1) })