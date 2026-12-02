# safety-starter

The sample repository for **Build with Safety**: one folder per step and per recipe. Each folder is complete and runnable, with a README and an `.env.example` (never a real key), so you can start at any step.

| Folder | Step |
| --- | --- |
| `01-first-check` | Step 1: Your first check |

More steps and recipes arrive as each one is verified against the release.

You need Node 24 or later, a developer workspace with the Safety API added (test access is enough), and a server key with the `safety:check` scope. The integration guide: https://developers.foreverlearning.ai/docs/safety/

Each checked turn, with its reply, is one turn at the Safety API's rate; a critical reading is never charged. Reading a session's state and the sequence read add no charge.

License: MIT (see LICENSE)
