import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/regole.js';
import { nuovoMazzo, pesca, pulisciMazzo, assiUsciti } from '../js/mazzo.js';
import { VUOTA } from '../js/stato.js';

const esito = (valore, briscola) => r.esitoCarta({ valore, seme: 'coppe' }, [briscola ? 'coppe' : 'spade']);
const applica = (valore, briscola) => r.applicaEsito(VUOTA, esito(valore, briscola)).scheda;

test('ogni riga della tabella degli esiti', () => {
  for (const v of [2, 4, 5, 6, 7]) {
    assert.equal(applica(v, true).spocchia, 2);
    assert.equal(applica(v, false).fastidio, 1);
    assert.ok(esito(v, false).riestrai);
  }
  for (const v of [8, 9, 10]) {
    assert.equal(applica(v, true).spocchia, 2);
    assert.ok(esito(v, true).bulla);
    assert.equal(applica(v, false).fastidio, 2);
    assert.ok(esito(v, false).lamento);
  }
  assert.equal(applica(3, true).pettegolezzo, true);
  assert.equal(applica(3, true).sagge, false);
  assert.equal(applica(3, false).fastidio, 3);
  assert.ok(esito(3, false).sproloquio);
  assert.equal(applica(1, true).sagge, true);
  const asso = applica(1, false);
  assert.deepEqual([asso.necrologio, asso.scenata, asso.fastidio], [true, true, 0]);
  assert.ok(esito(1, false).senzaScenata);
});

test('il seme aggiuntivo vale come briscola', () => {
  assert.ok(r.esitoCarta({ valore: 2, seme: 'spade' }, ['coppe', 'spade']).successo);
});

test('senza reimmissione, e al quarto asso si rimescola', () => {
  let m = nuovoMazzo('coppe');
  const viste = new Set();
  let esce;
  do {
    esce = pesca(m);
    assert.ok(!viste.has(esce.carta.nome));
    viste.add(esce.carta.nome);
    m = esce.mazzo;
  } while (!esce.rimescolato);
  assert.equal([...viste].filter((n) => n.startsWith('Asso')).length, 4);
  assert.deepEqual([m.carte.length, m.briscola, assiUsciti(m)], [40, '', 0]);
});

test('mazzo salvato non valido', () => {
  assert.equal(pulisciMazzo(null).carte.length, 40);
  assert.deepEqual(pulisciMazzo({ carte: [0, 0, 99, 'x', 5], briscola: 'picche' }), { carte: [0, 5], briscola: '' });
});
