import test from 'node:test';
import assert from 'node:assert/strict';
import { getSoraChatUrl, sendSoraMessages } from './soraService.js';

test('uses relative path for the local proxy or same-origin deployment', () => {
  assert.equal(getSoraChatUrl(), '/api/sora/chat');
});

test('appends the chat path to the configured backend base URL', () => {
  assert.equal(getSoraChatUrl(' https://example.onrender.com/// '), 'https://example.onrender.com/api/sora/chat');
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
    assert.equal(await sendSoraMessages([{ role: 'user', content: 'Hi' }]), 'Hello');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
