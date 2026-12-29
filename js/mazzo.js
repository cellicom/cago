// Mazzo personale senza reimmissione. Usciti i quattro assi si rimescola e la briscola va reimpostata.
import { carta, SEMI } from './generatori.js';

const CHIAVE = 'villa-pennichella:mazzo';

export const nuovoMazzo = (briscola = '') => ({ carte: Array.from({ length: 40 }, (_, i) => i), briscola });

export const assiUsciti = (mazzo) => 4 - mazzo.carte.filter((id) => id % 10 === 0).length;

export function pesca(mazzo, caso = Math.random) {
  const id = mazzo.carte[Math.floor(caso() * mazzo.carte.length)];
  const resto = { ...mazzo, carte: mazzo.carte.filter((c) => c !== id) };
  const rimescolato = assiUsciti(resto) === 4;
  return { mazzo: rimescolato ? nuovoMazzo() : resto, carta: carta(id), rimescolato };
}

export function pulisciMazzo(dati) {
  const carte = Array.isArray(dati?.carte)
    ? [...new Set(dati.carte)].filter((c) => Number.isInteger(c) && c >= 0 && c < 40)
    : [];
  const briscola = SEMI.includes(dati?.briscola) ? dati.briscola : '';
  return carte.some((c) => c % 10 === 0) ? { carte, briscola } : nuovoMazzo(briscola);
}

export function caricaMazzo() {
  try {
    return pulisciMazzo(JSON.parse(localStorage.getItem(CHIAVE)));
  } catch {
    return nuovoMazzo();
  }
}

export function salvaMazzo(mazzo) {
  try { localStorage.setItem(CHIAVE, JSON.stringify(mazzo)); } catch { /* memoria non disponibile */ }
}
