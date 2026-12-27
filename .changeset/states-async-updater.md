---
"@just-web/states": patch
---

Fix `set()` with an async updater that uses the draft after an `await`.
It threw `Cannot perform 'set' on a proxy that has been revoked` and dropped the change.

Other results of an async updater now match a sync updater:

- resolving to `null` sets the value to `null`, instead of keeping the previous value.
- after resolving to `nothing`, the next `set()` works from the cleared value, instead of the previous value.
- modifying the draft and also resolving to a new value rejects, instead of dropping the modification.
