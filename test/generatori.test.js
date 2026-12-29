import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as g from '../js/generatori.js';

const leggi = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url)));

test('il mazzo casuale va da asso di denari a re di spade', () => {
  assert.equal(g.cartaCasuale(() => 0).nome, 'Asso di denari');
  assert.equal(g.cartaCasuale(() => 0.999).nome, 'Re di spade');
});

test('cerca filtra per nome e tratti', () => {
  const p = leggi('personaggi');
  assert.equal(g.cerca(p, '').length, p.length);
  assert.ok(g.cerca(p, 'Marcel Chevalier').length === 1);
  assert.ok(g.cerca(p, 'karaoke').every((x) => JSON.stringify(x).includes('karaoke')));
});

test('formattaTempo', () => {
  assert.equal(g.formattaTempo(6 * 3600 * 1000), '6:00:00');
  assert.equal(g.formattaTempo(-5), '0:00:00');
});

test('dati completi e rimandi FAQ validi', () => {
  for (const p of leggi('personaggi')) {
    for (const k of ['nome', 'soprannome', 'cognome', 'ex', 'pensione', 'hobby', 'descrizione']) assert.equal(typeof p[k], 'string', k);
  }
  const faq = leggi('faq');
  for (const testo of Object.values(faq)) {
    for (const [, chiave] of testo.matchAll(/\|(\w+)\]/g)) assert.ok(chiave in faq, chiave);
  }
});
