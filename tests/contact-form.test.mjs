import assert from 'node:assert/strict';
import test from 'node:test';
import { submitContactMessage } from '../src/scripts/contact-form.js';

test('contact submission accepts successful Formspree responses', async () => {
  let request;
  await submitContactMessage('https://formspree.io/f/example', 'message-data', async (url, options) => {
    request = { url, options };
    return { ok: true, status: 200 };
  });

  assert.equal(request.url, 'https://formspree.io/f/example');
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.body, 'message-data');
  assert.equal(request.options.headers.Accept, 'application/json');
});

test('contact submission rejects unsuccessful responses', async () => {
  await assert.rejects(
    submitContactMessage('https://formspree.io/f/example', 'message-data', async () => ({
      ok: false,
      status: 503,
    })),
    /status 503/,
  );
});

test('contact submission propagates network errors', async () => {
  await assert.rejects(
    submitContactMessage('https://formspree.io/f/example', 'message-data', async () => {
      throw new TypeError('Network unavailable');
    }),
    /Network unavailable/,
  );
});
