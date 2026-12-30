// Funzioni pure dei generatori. `caso` è sostituibile nei test.
import { percorsoCarta } from './tema.js';

export const SEMI = ['denari', 'coppe', 'bastoni', 'spade'];
const VALORI = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Donna', 'Cavallo', 'Re'];
const CAMPI = ['nome', 'soprannome', 'cognome', 'ex', 'pensione', 'hobby', 'descrizione'];

export const scegli = (lista, caso = Math.random) => lista[Math.floor(caso() * lista.length)];

export const maiuscole = (testo) => testo.replace(/(^|\s)\p{L}/gu, (l) => l.toUpperCase());

// Ogni campo viene da un residente diverso, come nell'app originale.
// La descrizione racconta soprannome e tratti del suo residente: restano insieme.
// Si mescolano il nome (stesso sesso) e il cognome. Ritratti: 1-3 e 7-9 uomini, 4-6 e 10-12 donne.
export function anzianoCasuale(personaggi, caso = Math.random) {
  const storia = scegli(personaggi, caso);
  const { nome } = scegli(personaggi.filter((p) => p.sesso === storia.sesso), caso);
  const { cognome } = scegli(personaggi, caso);
  const volti = storia.sesso === 'f' ? [4, 5, 6, 10, 11, 12] : [1, 2, 3, 7, 8, 9];
  const campi = Object.fromEntries(CAMPI.map((k) => [k, storia[k]]));
  return { ...campi, nome, cognome, avatar: `img/avatar/avatar-${scegli(volti, caso)}.jpg` };
}

// Carte numerate da 0 a 39: dieci per seme.
export function carta(id) {
  const seme = SEMI[Math.floor(id / 10)];
  return { id, seme, valore: (id % 10) + 1, nome: `${VALORI[id % 10]} di ${seme}` };
}

export function immagineCarta({ id, nome }) {
  const img = new Image(200, 320);
  img.src = percorsoCarta(id);
  img.dataset.carta = id;
  img.alt = nome;
  img.className = 'carta';
  return img;
}

export const cartaCasuale = (caso = Math.random) => carta(Math.floor(caso() * 40));

export const senzaAccenti = (testo) => testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function cerca(personaggi, testo) {
  const t = senzaAccenti(testo.trim());
  if (!t) return personaggi;
  return personaggi.filter((p) =>
    [`${p.nome} ${p.cognome}`, p.soprannome, p.ex, p.pensione, p.hobby].some((v) => senzaAccenti(v).includes(t)));
}
