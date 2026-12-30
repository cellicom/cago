import { icona } from './icona.js';
import * as g from './generatori.js';
import { VERSIONE } from './versione.js';

const $ = (selettore) => document.querySelector(selettore);

function el(tag, testo = '', classe = '') {
  const nodo = document.createElement(tag);
  nodo.textContent = testo;
  if (classe) nodo.className = classe;
  return nodo;
}

function riquadro(titolo, ...contenuto) {
  const box = el('div', '', 'riquadro');
  box.append(el('h3', titolo), ...contenuto);
  return box;
}

// Stesse righe etichetta/valore di Home e Scheda.
function tratti(p) {
  const box = el('div', '', 'tratti');
  for (const [etichetta, valore] of [['Ex', p.ex], ['Pensione', p.pensione], ['Hobby', p.hobby]]) {
    const riga = el('span');
    riga.append(el('b', etichetta), el('strong', valore));
    box.append(riga);
  }
  return box;
}

function residente(p, usa) {
  const bottone = el('button', 'Usa come mia scheda');
  bottone.prepend(icona('ok'));
  bottone.type = 'button';
  bottone.addEventListener('click', () => usa({
    nome: g.maiuscole(p.nome), soprannome: g.maiuscole(p.soprannome), cognome: g.maiuscole(p.cognome),
    ex: p.ex, pensione: p.pensione, hobby: p.hobby,
  }, p.avatar));
  const ritratto = [];
  if (p.avatar) {
    const img = new Image(160, 160);
    img.src = p.avatar;
    img.alt = 'Ritratto';
    img.className = 'ritratto';
    ritratto.push(img);
  }
  return riquadro(`${g.maiuscole(p.nome)} "${g.maiuscole(p.soprannome)}" ${g.maiuscole(p.cognome)}`, ...ritratto, tratti(p), el('p', p.descrizione, 'descrizione'), bottone);
}

// "[testo|chiave]" diventa un pulsante che apre la voce collegata.
function rispostaFaq(testo) {
  const p = el('p');
  testo.split(/\[([^|\]]+\|\w+)\]/).forEach((pezzo, i) => {
    if (i % 2 === 0) return p.append(pezzo);
    const [etichetta, chiave] = pezzo.split('|');
    const rimando = el('button', etichetta, 'rimando');
    rimando.type = 'button';
    rimando.addEventListener('click', () => {
      const voce = $(`#faq [data-chiave="${chiave}"]`);
      voce.open = true;
      voce.querySelector('summary').focus();
      voce.scrollIntoView({ block: 'nearest' });
    });
    p.append(rimando);
  });
  return p;
}

function voce(titolo, ...contenuto) {
  const d = el('details');
  d.dataset.chiave = titolo;
  d.append(el('summary', g.maiuscole(titolo)), ...contenuto);
  return d;
}

function elenco(righe) {
  const ul = el('ul');
  ul.append(...righe.map((r) => el('li', r)));
  return ul;
}

// Nelle Regole: successo in verde, fallimento in rosso, le altre parole chiave in grassetto.
const CHIAVI = /\b(successo|fallimento|spocchia|fastidio|scenat[ae]|pettegolezz[oi]|parole sagge|necrologio|briscola|pennichella|sproloquio|lamentarsi|lamenta|lamento)\b/gi;

function evidenzia(radice) {
  const cammino = document.createTreeWalker(radice, NodeFilter.SHOW_TEXT);
  const testi = [];
  while (cammino.nextNode()) testi.push(cammino.currentNode);
  for (const nodo of testi) {
    if (nodo.parentElement.closest('summary, h2, h3, .segmenti, .indietro')) continue;
    const pezzi = nodo.data.split(CHIAVI);
    if (pezzi.length === 1) continue;
    // Con il gruppo nella regex le parole chiave stanno nelle posizioni dispari.
    nodo.replaceWith(...pezzi.map((pezzo, i) => (i % 2 ? el('strong', pezzo, `chiave ${pezzo.toLowerCase()}`) : pezzo)));
  }
}

const senzaAccenti = (testo) => testo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Cerca nel testo e nel nome della categoria; con una ricerca le categorie trovate si aprono.
function filtraDicerie() {
  const cercato = senzaAccenti($('#cerca-dicerie').value.trim());
  let totale = 0;
  for (const d of document.querySelectorAll('#pettegolezzi details')) {
    const tema = senzaAccenti(d.dataset.chiave).includes(cercato);
    let trovate = 0;
    for (const li of d.querySelectorAll('li')) {
      li.hidden = !tema && !senzaAccenti(li.textContent).includes(cercato);
      if (!li.hidden) trovate++;
    }
    d.hidden = !trovate;
    d.open = Boolean(cercato) && trovate > 0;
    d.querySelector('.quante').textContent = trovate;
    totale += trovate;
  }
  $('#quante-dicerie').textContent = totale === 1 ? '1 diceria' : `${totale} dicerie`;
}

async function leggi(nome) {
  const risposta = await fetch(`data/${nome}.json`);
  if (!risposta.ok) throw new Error(nome);
  return risposta.json();
}

export async function avviaPagine(usa, usaTratti) {
  $('#versione').textContent = VERSIONE;
  $('#apri-about').addEventListener('click', () => $('#about').showModal());
  $('#apri-notifiche').addEventListener('click', () => $('#notifiche').showModal());

  const nomi = ['temi', 'eventi', 'descrittori', 'personaggi', 'pettegolezzi', 'faq', 'opzionali', 'ricovero'];
  let dati;
  try {
    const letti = await Promise.all(nomi.map(leggi));
    dati = Object.fromEntries(nomi.map((n, i) => [n, letti[i]]));
  } catch {
    for (const s of ['#generatori h2', '#regole h2', '#home h2']) {
      $(s).after(el('p', 'Contenuti non caricati: ricarica la pagina.'));
    }
    return;
  }

  for (const dd of document.querySelectorAll('[data-cartella]')) dd.textContent = g.scegli(dati.ricovero[dd.dataset.cartella]);

  const genera = {
    anziano: () => residente(g.anzianoCasuale(dati.personaggi), usa),
    descrittori: () => {
      const d = dati.descrittori;
      const scelti = { ex: g.scegli(d.ex), pensione: g.scegli(d.pensione), hobby: g.scegli(d.hobby) };
      const bottone = el('button', 'Usa questi descrittori');
      bottone.prepend(icona('ok'));
      bottone.type = 'button';
      bottone.addEventListener('click', () => usaTratti(scelti));
      return riquadro('Descrittori casuali', tratti(scelti), bottone);
    },
    carta: () => {
      const carta = g.cartaCasuale();
      return riquadro(carta.nome, g.immagineCarta(carta));
    },
    tema: () => riquadro('Tema casuale', el('p', g.scegli(dati.temi))),
    evento: () => riquadro('Evento casuale', el('p', g.scegli(dati.eventi))),
    pettegolezzo: () => riquadro('Pettegolezzo', el('p', g.scegli(dati.pettegolezzi.generici))),
  };
  for (const b of document.querySelectorAll('[data-genera]')) {
    b.addEventListener('click', () => {
      $('#risultato').replaceChildren(genera[b.dataset.genera]());
      $('#risultato').scrollIntoView({ block: 'nearest' });
    });
  }

  const mostraResidenti = () => {
    const trovati = g.cerca(dati.personaggi, $('#cerca').value);
    $('#quanti').textContent = `Risultati: ${trovati.length}`;
    $('#residenti').replaceChildren(...trovati.map((p) => residente(p, usa)));
  };
  const chiavi = new Set(dati.personaggi.flatMap((p) => [p.ex, p.pensione, p.hobby]));
  $('#tratti').append(...[...chiavi].sort().map((c) => new Option(c)));
  $('#cerca').addEventListener('input', mostraResidenti);
  mostraResidenti();

  $('#pettegolezzi').append(...Object.entries(dati.pettegolezzi).map(([tema, righe]) => {
    const d = voce(tema, elenco(righe));
    d.querySelector('summary').append(el('span', righe.length, 'quante'));
    return d;
  }));
  $('#faq').append(...Object.keys(dati.faq).sort().map((k) => voce(k, rispostaFaq(dati.faq[k]))));
  $('#opzionali').append(...Object.entries(dati.opzionali).map(([k, v]) => voce(k, el('p', v))));
  evidenzia($('#regole'));

  $('#cerca-dicerie').addEventListener('input', filtraDicerie);
  filtraDicerie();
}
