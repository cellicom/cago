import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/regole.js';
import { VUOTA, pulisci } from '../js/stato.js';

test('Fastidio pieno segna la Scenata e svuota il contatore', () => {
  const { scheda, pennichella } = r.impostaFastidio({ ...VUOTA, fastidio: 3 }, 4);
  assert.deepEqual([scheda.fastidio, scheda.scenata, pennichella], [0, true, false]);
});

test('Fastidio di nuovo pieno con Scenata segnata: Pennichella', () => {
  assert.equal(r.impostaFastidio({ ...VUOTA, scenata: true }, 4).pennichella, true);
});

test('la terza Scenata porta alla Pennichella', () => {
  assert.equal(r.faiScenata({ ...VUOTA, scenate: 1 }).pennichella, false);
  assert.equal(r.faiScenata({ ...VUOTA, scenate: 2 }).pennichella, true);
});

test('risolta la Pennichella si azzera, il resto resta', () => {
  const s = r.risolviPennichella({ ...VUOTA, fastidio: 4, scenata: true, scenate: 3, spocchia: 2 });
  assert.deepEqual(s, { ...VUOTA, spocchia: 2 });
});

test('Spocchia piena segna il Pettegolezzo, usarlo azzera', () => {
  const { scheda } = r.impostaSpocchia(VUOTA, 4);
  assert.equal(scheda.pettegolezzo, true);
  assert.deepEqual(r.usaPettegolezzo(scheda), VUOTA);
});

test('pulisci scarta dati non validi', () => {
  assert.deepEqual(pulisci(null), VUOTA);
  const s = pulisci({ nome: 5, fastidio: 99, scenata: 'si', foto: 'http://x/y.png', extra: 1, hobby: 'bocce' });
  assert.deepEqual(s, { ...VUOTA, fastidio: 4, hobby: 'bocce' });
});

test('la Pennichella resta in sospeso finché non è risolta', () => {
  const s = { fastidio: 0, scenate: 0, scenata: false };
  assert.equal(r.inSospeso(s), false);
  assert.equal(r.inSospeso({ ...s, scenate: 3 }), true);
  assert.equal(r.inSospeso({ ...s, scenata: true, fastidio: 4 }), true);
  assert.equal(r.inSospeso(r.risolviPennichella({ ...s, scenate: 3 })), false);
});
