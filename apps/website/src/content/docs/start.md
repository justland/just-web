---
title: A first app
description: Create a just-web app, add two gizmos to it, and run it.
---

## Install

```sh
npm install @just-web/app
```

The package ships ES modules, so set `"type": "module"` in your `package.json`.

## Create an app

`justApp({ name })` returns an incubator. Add gizmos with `.with()` and build the app with `.create()`.

```ts
import { define, justApp, type LogGizmo } from '@just-web/app'

// a feature: a list of songs
const songs = define({
	async create() {
		return { songs: { list: ['Melt', 'World is Mine'] } }
	}
})

// a feature that needs the list
const player = define({
	static: define.require<LogGizmo>().require(songs),
	async create({ songs, log }) {
		return {
			player: {
				play(index: number) {
					const song = songs.list[index]
					log.info(`playing ${song}`)
					return song
				}
			}
		}
	}
})

const app = await justApp({ name: 'sing-along' }).with(songs).with(player).create()

console.log(app.player.play(0)) // => 'Melt'
console.log(app.name) // => 'sing-along'
console.log(app.id.length) // => 15
```

Running it also prints two log lines: `created (id: …)` when the app is built, and `playing Melt`.

The order matters: `songs` must come before `player`, because `player` reads it while it is created.
TypeScript rejects the other order. [Gizmos](../gizmos/) explains how.

## Name the app type

`justApp.Infer` gives the type of the app an incubator creates, without creating it.

```ts
import { justApp } from '@just-web/app'

const incubator = justApp({ name: 'sing-along' })

export type SingAlongApp = justApp.Infer<typeof incubator>

const app: SingAlongApp = await incubator.create()

console.log(Object.keys(app)) // => [ 'name', 'id', 'log' ]
```

## Next

- [Gizmos](../gizmos/): dependencies, order, start and cleanup.
- [Testing](../testing/): an app with a logger you can inspect.
- [All packages](../packages/): the features you can add.
