import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('il service worker salva tutti i file dell\'app', () => {
  const radice = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', radice), 'utf8');
  for (const cartella of ['css', 'js', 'data', 'img']) {
    for (const file of readdirSync(new URL(`${cartella}/`, radice), { recursive: true })) {
      if (!file.includes('.')) continue;
      assert.ok(sw.includes(`'${cartella}/${file}'`), `manca ${cartella}/${file}`);
    }
  }
});
