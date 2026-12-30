import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as g from '../js/generatori.js';

const leggi = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url)));

test('il mazzo casuale va da asso di denari a re di spade', () => {
  assert.equal(g.cartaCasuale(() => 0).nome, 'Asso di denari');
  assert.equal(g.cartaCasuale(() => 0.999).nome, 'Re di spade');
});

test('il ritratto segue il sesso del nome', () => {
  assert.match(g.anzianoCasuale([{ nome: 'elena', sesso: 'f' }], () => 0).avatar, /avatar-4/);
  assert.match(g.anzianoCasuale([{ nome: 'piero' }], () => 0.999).avatar, /avatar-9/);
});

test('tratti e descrizione vengono dallo stesso residente, con nome dello stesso sesso', () => {
  const p = leggi('personaggi');
  for (let i = 0; i < 300; i++) {
    const a = g.anzianoCasuale(p);
    const storia = p.find((x) => ['soprannome', 'ex', 'pensione', 'hobby', 'descrizione'].every((k) => x[k] === a[k]));
    assert.ok(storia);
    assert.ok(p.some((x) => x.nome === a.nome && x.sesso === storia.sesso));
  }
});

test('cerca filtra per nome e tratti', () => {
  const p = leggi('personaggi');
  assert.equal(g.cerca(p, '').length, p.length);
  assert.ok(g.cerca(p, 'Marcel Chevalier').length === 1);
  assert.ok(g.cerca(p, 'karaoke').every((x) => JSON.stringify(x).includes('karaoke')));
  const uno = { nome: 'niccolò', cognome: '', soprannome: '', ex: '', pensione: '', hobby: '' };
  assert.equal(g.cerca([uno], 'NICCOLO').length, 1);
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
