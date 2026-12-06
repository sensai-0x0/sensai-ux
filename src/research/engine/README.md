# Browser-safe research core

This app-owned snapshot contains only the dependency closure of the existing intake schema, method selection, sampling plan, and brief/evidence validators, plus the four methodology documents rendered by the app. The files are unchanged from the app's original engine pin, [`c9354ac9e279297139221e0a91e578cf4d1ccf59`](https://github.com/sensai-0x0/sensai-ux/tree/c9354ac9e279297139221e0a91e578cf4d1ccf59), reachable from the historical `develop` branch. No host, filesystem CLI, or plugin runtime is included.

- The browser validates and exports the strict `ResearchContext` JSON schema. The file contains intake fields, not participant records, and downloading it does not approve research or publish an artifact.
- The plugin imports the file separately. Its [context-import change](https://github.com/sensai-0x0/sensai-ux/commit/4183b9cd9d30e7886281d25d7eb5b214f12a0e79) did not change the shared schema.
- When updating this snapshot or moving to a separately released library, keep the source revision explicit and recheck intake export, evidence checks, and compatibility with the plugin importer. Do not add host code to the app to resolve a packaging change.
