---
title: Testing
description: justTestApp and the /testing entries of the just-web packages.
---

## justTestApp

```ts no-check
import { justTestApp } from '@just-web/app/testing'

justTestApp(options?: { name?: string; log?: LogTestGizmoOptions })
```

Returns an incubator like `justApp()`. The name defaults to `'test'`, the log level is `debug`,
and `app.log.reporter` keeps every message in memory.

```ts
import { justTestApp } from '@just-web/app/testing'

const app = await justTestApp().create()
app.log.debug('loading')
app.log.warn('slow')

console.log(app.name) // => 'test'
console.log(app.log.reporter.getLogMessagesWithLevel().slice(1)) // => [ '(DEBUG) loading', '(WARN) slow' ]
```

The first message, skipped by `slice(1)`, is `created (id: …)`.

Messages are not written to the console unless you pass `log: { emitLog: true }`.

## Test a gizmo

Give the gizmo what it requires, either with the real gizmo or with a stand-in through `.merge()`.

```ts
import { define, type LogGizmo } from '@just-web/app'
import { justTestApp } from '@just-web/app/testing'

const player = define({
	static: define.require<LogGizmo & { store: { load(): string } }>(),
	async create({ store, log }) {
		return {
			player: {
				play() {
					log.info(`playing ${store.load()}`)
				}
			}
		}
	}
})

const app = await justTestApp()
	.merge({ store: { load: () => 'Melt' } })
	.with(player)
	.create()
app.player.play()

console.log(app.log.reporter.getLogMessages().at(-1)) // => 'playing Melt'
```

## Testing entries

| Import from | Exports |
| --- | --- |
| `@just-web/app/testing` | `justTestApp`, [`logTestGizmoFn`](../core/log/#testing), [`idTestGizmoFn`](../core/id/#idtestgizmofn), sample gizmos from `@unional/gizmo/testing` |
| `@just-web/browser/testing` | [`browserTestGizmoFn`, `stubStorage`, `stubLocalStorage`, `stubSessionStorage`, `throwBrowserError`](../browser/browser/#testing) |
| `@just-web/fetch/testing` | [`fetchTestGizmoFn`](../browser/fetch/#fetchtestgizmofn) |
| `@just-web/history/testing` | [`createMemoryHistory`](../browser/navigation/#creatememoryhistory) |
| `@just-web/os/testing` | [`osTestGizmoFn`](../interaction/keyboard/#ostestgizmofn) |
| `@just-web/preferences/testing` | [`setupMemoryPreferencesTestApp`](../state/preferences/#testing) |
| `@just-web/browser-preferences/testing` | [`browserPreferencesGizmoTestApp`](../state/preferences/#testing) |
| `@just-web/browser-keyboard/testing` | [`browserKeyboardGizmoTestApp`](../interaction/keyboard/#browserkeyboardgizmotestapp) |
| `@just-web/presets-browser/testing` | [`presetsBrowserTestGizmoFn`](../browser/preset/#presetsbrowsertestgizmofn) |

The sample gizmos, such as `leafGizmo`, `leafWithStartGizmo` and `sideEffectGizmo`,
exist for testing gizmo composition itself.

```ts
import { justTestApp, leafGizmo } from '@just-web/app/testing'

const app = await justTestApp().with(leafGizmo).create()

console.log(app.leaf.foo()) // => 1
```
