// Logica pura della scheda (manuale pp. 6-9). Ogni funzione ritorna { scheda, pennichella }.
export const PIENO = 4;
export const SCENATE_MAX = 3;

const esito = (scheda, pennichella = false) => ({ scheda, pennichella });

// Contatore pieno: si segna "Scenata!" e si svuota; se era già segnata, Pennichella.
export function impostaFastidio(s, n) {
  if (n < PIENO) return esito({ ...s, fastidio: Math.max(0, n) });
  if (s.scenata) return esito({ ...s, fastidio: PIENO }, true);
  return esito({ ...s, fastidio: 0, scenata: true });
}

export function impostaSpocchia(s, n) {
  const spocchia = Math.min(PIENO, Math.max(0, n));
  return esito({ ...s, spocchia, pettegolezzo: s.pettegolezzo || spocchia === PIENO });
}

export function faiScenata(s) {
  const scenate = Math.min(SCENATE_MAX, s.scenate + 1);
  return esito({ ...s, scenata: false, scenate }, scenate === SCENATE_MAX);
}

// Pennichella scattata ma non ancora risolta (finestra annullata o pagina ricaricata).
export const inSospeso = (s) => s.scenate >= SCENATE_MAX || (s.scenata && s.fastidio >= PIENO);

export const usaPettegolezzo = (s) => ({ ...s, pettegolezzo: false, spocchia: 0 });

export const risolviPennichella = (s) => ({ ...s, fastidio: 0, scenata: false, scenate: 0 });

// Esiti delle carte (manuale pp. 12-13; Parole Sagge con l'asso di briscola, p. 11).
const TIPO = { 1: 'asso', 3: 'tre', 8: 'figura', 9: 'figura', 10: 'figura' };
const EFFETTI = {
  numerata: [{ spocchia: 2 }, { fastidio: 1, riestrai: true }],
  figura: [{ spocchia: 2, bulla: true }, { fastidio: 2, lamento: true }],
  tre: [{ spocchia: 4 }, { fastidio: 3, sproloquio: true }],
  asso: [{ sagge: true, gossip: true }, { fastidio: 4, necrologio: true, senzaScenata: true }],
};

export function esitoCarta({ valore, seme }, briscole) {
  const tipo = TIPO[valore] ?? 'numerata';
  const briscola = briscole.includes(seme);
  return { tipo, briscola, successo: briscola, ...EFFETTI[tipo][briscola ? 0 : 1] };
}

export function aumentaFastidio(s, n) {
  return n ? impostaFastidio(s, s.fastidio + n) : esito(s);
}

export function applicaEsito(s, e) {
  let scheda = impostaSpocchia(s, s.spocchia + (e.spocchia ?? 0)).scheda;
  if (e.sagge) scheda = { ...scheda, sagge: true };
  if (e.necrologio) scheda = { ...scheda, necrologio: true };
  return aumentaFastidio(scheda, e.fastidio ?? 0);
}
