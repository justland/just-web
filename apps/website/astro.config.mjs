// @ts-check
import starlight from '@astrojs/starlight'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

// The pull request preview builds under another base path.
const base = process.env.SITE_BASE ?? '/just-web/'

export default defineConfig({
	site: 'https://justland.github.io',
	base,
	server: { open: base },
	vite: { plugins: [tailwindcss()] },
	integrations: [
		starlight({
			title: 'just-web',
			description: 'A plugin-based application framework.',
			favicon: '/img/logo.svg',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo-dark.svg',
				alt: 'just-web'
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/justland/just-web' }],
			customCss: ['./src/styles/global.css'],
			sidebar: [
				{ label: 'Overview', link: '/' },
				{
					label: 'Get started',
					items: [
						{ label: 'A first app', slug: 'start' },
						{ label: 'Gizmos', slug: 'gizmos' },
						{ label: 'Testing', slug: 'testing' }
					]
				},
				{
					label: 'Core',
					items: [
						{ label: 'app', slug: 'core/app' },
						{ label: 'log', slug: 'core/log' },
						{ label: 'id', slug: 'core/id' }
					]
				},
				{
					label: 'State',
					items: [
						{ label: 'states', slug: 'state/states' },
						{ label: 'preferences', slug: 'state/preferences' }
					]
				},
				{
					label: 'Interaction',
					items: [
						{ label: 'commands', slug: 'interaction/commands' },
						{ label: 'keyboard', slug: 'interaction/keyboard' },
						{ label: 'events', slug: 'interaction/events' }
					]
				},
				{
					label: 'Browser',
					items: [
						{ label: 'browser', slug: 'browser/browser' },
						{ label: 'fetch', slug: 'browser/fetch' },
						{ label: 'navigation', slug: 'browser/navigation' },
						{ label: 'preset', slug: 'browser/preset' }
					]
				},
				{ label: 'Internationalization', slug: 'i18n' },
				{ label: 'All packages', slug: 'packages' }
			]
		})
	]
})
