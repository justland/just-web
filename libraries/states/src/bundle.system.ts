import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'tsdown'
import { afterAll, beforeAll, expect, it } from 'vitest'

// Tests the bundle, not the source: a dependency inlined by the bundler gets its own module state,
// which only shows in the built output.
const cwd = fileURLToPath(new URL('..', import.meta.url))
// Inside the package, so that the bundle resolves its imports as the published one does.
const outDir = fileURLToPath(new URL('../node_modules/.tmp-bundle-test', import.meta.url))

beforeAll(async () => {
	await build({ cwd, outDir, clean: false, logLevel: 'silent' })
}, 60_000)

afterAll(() => rmSync(outDir, { recursive: true, force: true }))

it('logs a standalone state to the reporters of the app', () => {
	const script = `
		import { createMemoryLogReporter, justApp, logLevels } from '@just-web/app'
		import { createState } from ${JSON.stringify(pathToFileURL(`${outDir}/index.mjs`).href)}

		const reporter = createMemoryLogReporter()
		await justApp({ name: 'test', log: { logLevel: logLevels.all, reporters: [reporter] } }).create()
		const [, set] = createState(0)
		set(1)
		console.log(JSON.stringify(reporter.logs.map(l => [l.id, ...l.args])))
	`
	const stdout = execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd, encoding: 'utf8' })

	expect(JSON.parse(stdout)).toContainEqual(['@just-web/states', 'state changed:', 0, 1])
})
