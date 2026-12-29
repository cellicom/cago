import * as g from './generatori.js';
import { VERSIONE } from './versione.js';

const $ = (selettore) => document.querySelector(selettore);
const CHIAVE_MEDICINE = 'villa-pennichella:medicine';
const INTERVALLO = 6 * 60 * 60 * 1000;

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

const tratti = (p) => el('p', `Ex ${p.ex}, ${p.pensione} in pensione, con l'hobby di ${p.hobby}.`);

function residente(p, usa) {
  const bottone = el('button', 'Usa come mia scheda');
  bottone.type = 'button';
  bottone.addEventListener('click', () => usa({
    nome: g.maiuscole(p.nome), soprannome: g.maiuscole(p.soprannome), cognome: g.maiuscole(p.cognome),
    ex: p.ex, pensione: p.pensione, hobby: p.hobby,
  }));
  return riquadro(`${g.maiuscole(p.nome)} "${g.maiuscole(p.soprannome)}" ${g.maiuscole(p.cognome)}`, tratti(p), el('p', p.descrizione, 'descrizione'), bottone);
}

function medicine() {
  let scadenza = 0;
  try { scadenza = Number(localStorage.getItem(CHIAVE_MEDICINE)); } catch { /* memoria non disponibile */ }
  const riparti = () => {
    scadenza = Date.now() + INTERVALLO;
    try { localStorage.setItem(CHIAVE_MEDICINE, scadenza); } catch { /* memoria non disponibile */ }
    mostra();
  };
  const mostra = () => {
    const resta = scadenza - Date.now();
    const testo = resta > 0 ? g.formattaTempo(resta) : 'Prendi le medicine!';
    if ($('#timer').textContent !== testo) $('#timer').textContent = testo;
  };
  $('#medicine').addEventListener('click', riparti);
  if (scadenza > 0) mostra(); else riparti();
  setInterval(mostra, 1000);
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

async function leggi(nome) {
  const risposta = await fetch(`data/${nome}.json`);
  if (!risposta.ok) throw new Error(nome);
  return risposta.json();
}

export async function avviaPagine(usa) {
  medicine();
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
      return riquadro('Descrittori casuali', tratti({ ex: g.scegli(d.ex), pensione: g.scegli(d.pensione), hobby: g.scegli(d.hobby) }));
    },
    carta: () => {
      const carta = g.cartaCasuale();
      return riquadro(carta.nome, el('p', String(carta.valore), `carta ${carta.seme}`));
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

  $('#pettegolezzi').append(...Object.entries(dati.pettegolezzi).map(([tema, righe]) => voce(tema, elenco(righe))));
  $('#faq').append(...Object.keys(dati.faq).sort().map((k) => voce(k, rispostaFaq(dati.faq[k]))));
  $('#opzionali').append(...Object.entries(dati.opzionali).map(([k, v]) => voce(k, el('p', v))));
}
