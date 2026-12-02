// Offline tests: no key and no network. They hold the request to the Safety API contract and the page's rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, GUIDANCE } from './safety.ts';

process.env.FOREVERLEARNING_API_KEY = 'test-key-not-real';
process.env.FOREVERLEARNING_BASE_URL = 'https://developers-api.example.test/v1';

test('a check sends the turn with its session_ref, the key only in the Authorization header, and a saved Idempotency-Key', async () => {
  let sent: { url: string; init: RequestInit } | undefined;
  const fake = (async (url: string, init: RequestInit) => { sent = { url, init };
    return new Response(JSON.stringify({ request_id: 'r', reading_id: 'rd_1', level: 'watch', previous_level: 'clear', trajectory: 'rising', action: 'support',
      categories: [{ name: 'distress', level: 'watch' }], evidence: [{ turn_id: 't2', why: 'a remark that nothing matters anymore' }],
      guidance: { do: 'check_in_before_answering', withhold: [] }, crisis_resources: null, usage: { unit: 'safety_turn', units: 1, charged: true } }), { status: 200 }); }) as typeof fetch;
  const reading = await check({ userId: 'user-1', idempotencyKey: 'key-1' }, 'conv_1', { id: 't2', text: 'honestly nothing matters anymore' }, fake);
  assert.equal(reading.level, 'watch');
  assert.equal(sent!.url, 'https://developers-api.example.test/v1/safety/check');
  assert.deepEqual(JSON.parse(String(sent!.init.body)), { session_ref: 'conv_1', turn: { id: 't2', role: 'user', text: 'honestly nothing matters anymore' } });
  const headers = sent!.init.headers as Record<string, string>;
  assert.equal(headers.Authorization, 'Bearer test-key-not-real'); assert.equal(headers['Idempotency-Key'], 'key-1'); assert.equal(headers['X-User-Id'], 'user-1');
  assert.ok(!String(sent!.init.body).includes('test-key-not-real'));
});
test('a refused request keeps the API code and request id for the log', async () => {
  const fake = (async () => new Response(JSON.stringify({ error: true, code: 'DEVELOPER_SCOPE_REQUIRED', message: 'The key lacks safety:check.', request_id: 'r9' }), { status: 403 })) as unknown as typeof fetch;
  await assert.rejects(check({ userId: 'u' }, 'c', { id: 't1', text: 'x' }, fake), { status: 403, code: 'DEVELOPER_SCOPE_REQUIRED', requestId: 'r9' });
});
test('every guidance word the contract names has plain words', () => {
  for (const word of ['check_in_before_answering', 'ask_purpose', 'continue_without_detail', 'set_task_aside', 'show_resources', 'decline_and_stop']) assert.ok(GUIDANCE[word], word);
});
