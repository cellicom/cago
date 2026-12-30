import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { IMMAGINI } from '../js/immagini.js';

test('il service worker e il download coprono tutti i file dell\'app', () => {
  const radice = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', radice), 'utf8');
  for (const cartella of ['css', 'js', 'data', 'img']) {
    for (const file of readdirSync(new URL(`${cartella}/`, radice), { recursive: true })) {
      if (!file.includes('.')) continue;
      const nome = `${cartella}/${file}`;
      assert.ok(sw.includes(`'${nome}'`) || IMMAGINI.includes(nome), `manca ${nome}`);
    }
  }
  // Un file inesistente farebbe fallire tutto il download.
  for (const file of IMMAGINI) assert.ok(existsSync(new URL(file, radice)), `non esiste ${file}`);
});
