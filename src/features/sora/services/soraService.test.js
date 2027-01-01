import test from 'node:test';
import assert from 'node:assert/strict';
import { conversationWindow, getSoraChatUrl, sendSoraMessages } from './soraService.js';

test('uses relative path for the local proxy or same-origin deployment', () => {
  assert.equal(getSoraChatUrl(), '/api/sora/chat');
});

test('appends the chat path to the configured backend base URL', () => {
  assert.equal(
    getSoraChatUrl(' https://example.onrender.com/// '),
    'https://example.onrender.com/api/sora/chat',
  );
});

test('uses the configured Render origin in production without duplicate slashes', () => {
  assert.equal(
    getSoraChatUrl('https://romsay-api.onrender.com///', true),
    'https://romsay-api.onrender.com/api/sora/chat',
  );
});

test('does not fall back to Vercel when the production base URL is missing', () => {
  for (const value of ['', '  ', '///', '/api', 'http://localhost:5000']) {
    assert.throws(() => getSoraChatUrl(value, true), /Sora is not configured/);
  }
});

test('sends messages to the same-origin endpoint when no base URL is configured', async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, '/api/sora/chat');
      assert.equal(options.method, 'POST');
      assert.deepEqual(JSON.parse(options.body), { messages: [{ role: 'user', content: 'Hi' }] });
      return { ok: true, json: async () => ({ reply: 'Hello' }) };
    };
    assert.equal(
      await sendSoraMessages([{ role: 'user', content: 'Hi' }], {
        mode: 'listen',
        note: 'ignored',
      }),
      'Hello',
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
test('streams fragmented Khmer and rejects incomplete replies', async (t) => {
  const encoder = new TextEncoder();
  const bytes = encoder.encode('{"delta":"សួស្តី"}\n{"delta":"!"}\n');
  let complete = true;
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
            if (complete) controller.enqueue(encoder.encode('{"done":true}\n'));
            controller.close();
          },
        }),
        { headers: { 'content-type': 'application/x-ndjson' } },
      ),
  );
  const updates = [];
  await sendSoraMessages([], {}, (text) => updates.push(text));
  assert.deepEqual(updates, ['សួស្តី', 'សួស្តី!']);
  complete = false;
  await assert.rejects(
    sendSoraMessages([], {}, () => {}),
    /interrupted/,
  );
});

test('keeps Khmer history within the server limit and preserves the first user detail', () => {
  const turns = Array.from({ length: 41 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: i === 0 ? 'Dara' : 'ក'.repeat(4000),
  }));
  const { recent, recap } = conversationWindow(turns);
  assert.ok(recap.startsWith('Dara'));
  assert.equal(recent.length % 2, 1);
  assert.equal(recent[0].role, 'user');
  assert.ok(Buffer.byteLength(JSON.stringify({ messages: recent, recap })) < 100000);
});

test('attaches a local page to the completed streamed message', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response('{"delta":"Here for you."}\n{"done":true,"page":"support"}\n', {
        headers: { 'content-type': 'application/x-ndjson' },
      }),
  );
  const updates = [];
  await sendSoraMessages([{ role: 'user', content: 'Help' }], {}, (...args) => updates.push(args));
  assert.deepEqual(updates.at(-1), ['Here for you.', false, 'support']);
});

test('sends the access token to the backend', async (t) => {
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer test-access-token');
    return { ok: true, json: async () => ({ reply: 'Hello' }) };
  });
  await sendSoraMessages([{ role: 'user', content: 'Hi' }], { accessToken: 'test-access-token' });
});

test('retains a bounded recent window and earlier excerpts in a long conversation', () => {
  const turns = Array.from({ length: 51 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: i === 0 ? 'My dog is called Mango.' : `Turn ${i}`,
  }));
  const { recent, recap } = conversationWindow(turns);
  assert.equal(recent.length, 19);
  assert.equal(recent[0].role, 'user');
  assert.equal(recent.at(-1).content, 'Turn 50');
  assert.match(recap, /My dog is called Mango/);
});
