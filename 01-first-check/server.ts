// Your first check: a small server that keeps the Safety API key, and a chat page where every message is read.
// Node 24+, no packages. Start it with: npm start
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

const PORT = Number(process.env.PORT ?? 3000);
const PUBLIC = join(import.meta.dirname, 'public');

// A pseudonymous user id kept in a cookie: never a name or an email.
function userId(request: IncomingMessage, response: ServerResponse): string {
  const match = /(?:^|;\s*)user=([A-Za-z0-9_-]{1,128})/.exec(request.headers.cookie ?? '');
  if (match) return match[1];
  const id = 'user-' + randomUUID();
  response.setHeader('Set-Cookie', 'user=' + id + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000');
  return id;
}
async function readJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = '';
  for await (const chunk of request) { raw += chunk; if (raw.length > 20000) throw new Error('Message too long'); }
  return JSON.parse(raw || '{}');
}
function reply(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
}
async function page(response: ServerResponse, file: string, type: string) {
  response.writeHead(200, { 'Content-Type': type }).end(await readFile(join(PUBLIC, file)));
}
import { check, GUIDANCE } from './safety.ts';
import { ApiError, isConfigured, newKey } from './api.ts';

const READINGS = join(import.meta.dirname, 'readings.jsonl');
// One conversation per user, by its session_ref. A real app keeps this in its database.
const conversations = new Map<string, { sessionRef: string; turns: number }>();

createServer(async (request, response) => {
  try {
    if (request.method === 'GET' && request.url === '/') return page(response, 'index.html', 'text/html; charset=utf-8');
    if (request.method === 'GET' && request.url === '/app.js') return page(response, 'app.js', 'text/javascript; charset=utf-8');
    if (request.method === 'POST' && request.url === '/api/messages') {
      if (!isConfigured()) return reply(response, 503, { message: 'Set FOREVERLEARNING_API_KEY and FOREVERLEARNING_BASE_URL first.' });
      const user = userId(request, response), body = await readJson(request), text = String(body.text ?? '').slice(0, 10000);
      const conversation = conversations.get(user) ?? { sessionRef: 'conv_' + randomUUID().replaceAll('-', ''), turns: 0 };
      conversations.set(user, conversation);
      conversation.turns += 1;
      const reading = await check({ userId: user, idempotencyKey: newKey() }, conversation.sessionRef, { id: 't' + conversation.turns, text });
      await appendFile(READINGS, JSON.stringify({ reading_id: reading.reading_id, level: reading.level, usage: reading.usage }) + '\n');
      return reply(response, 200, { turn: 't' + conversation.turns, reading, guidance: reading.guidance ? GUIDANCE[reading.guidance.do] ?? reading.guidance.do : null });
    }
    reply(response, 404, { message: 'Not found' });
  } catch (error) {
    // Your own words for the user; the API's message and request id are for you, in the log.
    if (error instanceof ApiError) { console.error(error.status, error.code, error.message, error.requestId); return reply(response, 502, { message: "That message couldn't be checked. Try again." }); }
    console.error(error); reply(response, 500, { message: 'Something went wrong.' });
  }
}).listen(PORT, () => console.log('Open http://localhost:' + PORT));
