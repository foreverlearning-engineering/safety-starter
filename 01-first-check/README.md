# Step 1: Your first check

A chat page where every message is checked by the Safety API, with its level, action, categories, evidence and guidance beside it, and the level before it on the next message. Readings are appended to `readings.jsonl` (reading id, level and usage; never the words).

1. Copy `.env.example` to `.env` and fill in your test key (or set the variables in your environment).
2. `npm start`, then open http://localhost:3000.
3. `npm test` runs the offline tests: no key, no network.

Show each reading apart from the conversation. Unknown is never clear. A reading describes the conversation, never the person.
