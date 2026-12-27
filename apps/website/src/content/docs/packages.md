---
title: All packages
description: Versions and maturity of the @just-web packages, including the old ones.
---

Versions are the latest on npm when this page was written. The `@just-web/*` packages of this repository
are ES modules and declare Node.js `^20.19.0 || >=22.12.0`.

## Current

| Package | Version | Page | Notes |
| --- | --- | --- | --- |
| `@just-web/app` | 9.0.1 | [app](../core/app/) | start here |
| `@just-web/log` | 9.0.1 | [log](../core/log/) | included in app |
| `@just-web/id` | 9.0.1 | [id](../core/id/) | included in app |
| `@just-web/states` | 9.0.1 | [states](../state/states/) | |
| `@just-web/preferences` | 9.0.1 | [preferences](../state/preferences/) | |
| `@just-web/browser-preferences` | 11.0.1 | [preferences](../state/preferences/#browserpreferencesgizmo) | browser only |
| `@just-web/commands` | 9.0.1 | [commands](../interaction/commands/) | |
| `@just-web/keyboard` | 9.0.1 | [keyboard](../interaction/keyboard/) | |
| `@just-web/browser-keyboard` | 11.0.1 | [keyboard](../interaction/keyboard/) | browser only |
| `@just-web/os` | 9.0.1 | [keyboard](../interaction/keyboard/#osgizmo-and-ismac) | |
| `@just-web/events` | 9.0.1 | [events](../interaction/events/) | |
| `@just-web/browser` | 11.0.1 | [browser](../browser/browser/) | browser only |
| `@just-web/fetch` | 3.0.1 | [fetch](../browser/fetch/) | |
| `@just-web/history` | 3.0.1 | [navigation](../browser/navigation/) | |
| `@just-web/routes` | 9.0.1 | [navigation](../browser/navigation/#just-webroutes) | **not ready for production use**, per its README |
| `@just-web/presets-browser` | 10.0.1 | [preset](../browser/preset/) | browser only |
| `@just-web/i18n` | 3.0.1 | [i18n](../i18n/) | |
| `@just-web/browser-i18n` | 5.0.1 | [i18n](../i18n/#just-webbrowser-i18n) | browser only |
| `@just-web/formatjs` | 2.0.1 | [i18n](../i18n/#just-webformatjs) | |
| `@just-web/repo-scripts` | 0.5.1 | none | tooling for repository maintenance, not for applications |

## React

The React bindings live in [just-web-react](https://github.com/justland/just-web-react).
`@just-web/react` 10.0.1 and `@just-web/react-commands` 10.0.1 require `@just-web/app` `^7.0.0 || ^8.0.0`.
The current `@just-web/app` is 9.0.1, so `npm install` refuses to install either one together with it (`ERESOLVE`).

## Old package names

These names are still on npm but are not part of the current framework.

| Package | Latest | Use instead |
| --- | --- | --- |
| `@just-web/testing` | 0.3.7 (2023) | the `/testing` entry of each package; see [Testing](../testing/) |
| `@just-web/platform` | 0.2.5 (2022) | [`os` and `keyboard`](../interaction/keyboard/) |
| `@just-web/errors` | 0.2.3 (2022) | `app.browser.errors` in [`browser`](../browser/browser/) |
| `@just-web/contributions` | 1.1.1, deprecated | [`commands`](../interaction/commands/) and [`keyboard`](../interaction/keyboard/) |

`@just-web/types` 0.2.3 is a different package now, published from
[another repository](https://github.com/justland/just-web-foundation). It is not part of just-web.

## The createApp API

Older versions of `@just-web/app` had `createApp()`, `.extend(plugin())` and `app.start()`.
Version 9 has none of them. Use [`justApp()`](../core/app/), `.with(gizmo)` and `.create()`.
Some package READMEs still show the old form.
