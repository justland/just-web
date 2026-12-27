import type { KnipConfig } from 'knip'

const config: KnipConfig = {
	workspaces: {
		'examples/*': {
			entry: ['src/index.ts', 'src/testing/index.ts']
		},
		'frameworks/*': {
			entry: ['src/index.ts', 'src/testing/index.ts']
		},
		'plugins/*': {
			entry: ['src/index.ts', 'src/testing/index.ts']
		},
		'libraries/*': {
			entry: ['src/index.ts', 'src/testing/index.ts']
		},
		'presets/*': {
			entry: ['src/index.ts', 'src/testing/index.ts']
		},
		'tools/*': {
			entry: ['src/index.ts']
		}
	},
	vitest: {
		entry: ['**/*.{spec,test,unit,accept,integrate,system,perf,stress}.*']
	},
	// apps/website is a standalone pnpm project, outside this workspace.
	ignore: ['**/tslib/*', '**/testing/*', 'apps/website/**'],
	ignoreDependencies: [
		// Need patching
		'@changesets/assemble-release-plan',
		// CI testing dependencies
		'playwright',
		// Build and tooling dependencies
		'@repobuddy/*',
		'repobuddy',
		// Type-only dependencies that may be inferred
		'@just-web/repo-scripts'
	]
}

export default config
