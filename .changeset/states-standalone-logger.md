---
"@just-web/states": patch
---

Declare `@just-web/app` as a peer dependency.

- A standalone `createState` logs to the app's reporters again. The published bundle carried its own copy of the logger.
- The type declarations no longer fail with `Cannot find module '@just-web/app'` when `states` is installed alone.

If your package manager does not install peer dependencies, add `@just-web/app` to your project.
