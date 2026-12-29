// Funzioni pure dei generatori. `caso` è sostituibile nei test.
export const SEMI = ['denari', 'coppe', 'bastoni', 'spade'];
const VALORI = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Donna', 'Cavallo', 'Re'];
const CAMPI = ['nome', 'soprannome', 'cognome', 'ex', 'pensione', 'hobby', 'descrizione'];

export const scegli = (lista, caso = Math.random) => lista[Math.floor(caso() * lista.length)];

export const maiuscole = (testo) => testo.replace(/(^|\s)\p{L}/gu, (l) => l.toUpperCase());

// Ogni campo viene da un residente diverso, come nell'app originale.
export const anzianoCasuale = (personaggi, caso = Math.random) =>
  Object.fromEntries(CAMPI.map((k) => [k, scegli(personaggi, caso)[k]]));

// Carte numerate da 0 a 39: dieci per seme.
export function carta(id) {
  const seme = SEMI[Math.floor(id / 10)];
  return { id, seme, valore: (id % 10) + 1, nome: `${VALORI[id % 10]} di ${seme}` };
}

export function immagineCarta({ id, nome }) {
  const img = new Image(200, 320);
  img.src = `img/carta-${id}.jpg`;
  img.alt = nome;
  img.className = 'carta';
  return img;
}

export const cartaCasuale = (caso = Math.random) => carta(Math.floor(caso() * 40));

export function cerca(personaggi, testo) {
  const t = testo.trim().toLowerCase();
  if (!t) return personaggi;
  return personaggi.filter((p) =>
    [`${p.nome} ${p.cognome}`, p.soprannome, p.ex, p.pensione, p.hobby].some((v) => v.toLowerCase().includes(t)));
}
