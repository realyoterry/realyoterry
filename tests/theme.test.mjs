import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../src/components/theme.astro', import.meta.url), 'utf8');
const [, themeScript] = source.match(/<script is:inline>([\s\S]*?)<\/script>/) ?? [];
assert.ok(themeScript, 'theme initialization script must exist');

function createClassList() {
  const values = new Set();
  return {
    add: (...names) => names.forEach((name) => values.add(name)),
    remove: (...names) => names.forEach((name) => values.delete(name)),
    contains: (name) => values.has(name),
  };
}

function initializeTheme({ prefersDark, savedTheme = null }) {
  const stored = new Map(savedTheme === null ? [] : [['lightMode', savedTheme]]);
  const events = [];
  const attributes = new Map();
  let onReady;
  const controls = new Map([
    ['sunIcon', { classList: createClassList() }],
    ['moonIcon', { classList: createClassList() }],
    ['themeToggle', { setAttribute: (name, value) => attributes.set(name, value) }],
  ]);
  const document = {
    readyState: 'loading',
    documentElement: { classList: createClassList() },
    getElementById: (id) => controls.get(id),
    addEventListener: (name, callback) => {
      if (name === 'DOMContentLoaded') onReady = callback;
    },
  };
  const localStorage = {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  };

  runInNewContext(themeScript, {
    document,
    localStorage,
    window: {
      matchMedia: () => ({ matches: prefersDark }),
      dispatchEvent: (event) => events.push(event),
    },
    CustomEvent: class {
      constructor(type, init) {
        this.type = type;
        this.detail = init.detail;
      }
    },
  });
  onReady();

  return {
    isLightTheme: document.documentElement.classList.contains('dark'),
    savedTheme: stored.get('lightMode'),
    eventTheme: events[0]?.detail,
    toggleLabel: attributes.get('aria-label'),
  };
}

test('theme follows the system dark preference when no preference is saved', () => {
  assert.deepEqual(initializeTheme({ prefersDark: true }), {
    isLightTheme: false,
    savedTheme: 'false',
    eventTheme: 'dark',
    toggleLabel: 'Switch to light mode',
  });
});

test('theme follows the system light preference when no preference is saved', () => {
  assert.deepEqual(initializeTheme({ prefersDark: false }), {
    isLightTheme: true,
    savedTheme: 'true',
    eventTheme: 'light',
    toggleLabel: 'Switch to dark mode',
  });
});

test('saved theme takes precedence over the system preference', () => {
  assert.equal(initializeTheme({ prefersDark: false, savedTheme: 'false' }).isLightTheme, false);
  assert.equal(initializeTheme({ prefersDark: true, savedTheme: 'true' }).isLightTheme, true);
});
