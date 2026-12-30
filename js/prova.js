import { conferma } from './conferma.js';
import { icona } from './icona.js';
import * as regole from './regole.js';
import { pesca, nuovoMazzo, assiUsciti, caricaMazzo, salvaMazzo } from './mazzo.js';
import { scegli, immagineCarta } from './generatori.js';

const $ = (selettore) => document.querySelector(selettore);

function el(tag, testo = '', classe = '') {
  const nodo = document.createElement(tag);
  nodo.textContent = testo;
  if (classe) nodo.className = classe;
  return nodo;
}

function bottone(testo, nome, azione) {
  const b = el('button');
  // La parte tra parentesi va a capo, più piccola.
  const [azioneTesto, nota] = testo.split(/ (?=\()/);
  const scritta = el('span', `${azioneTesto} `);
  if (nota) scritta.append(el('small', nota));
  b.append(icona(nome), scritta);
  b.type = 'button';
  b.addEventListener('click', () => azione(b));
  return b;
}

export function avviaProva(leggiScheda, aggiorna) {
  let mazzo = caricaMazzo();
  const finestra = $('#pennichella');

  function cambiaMazzo(nuovo) {
    mazzo = nuovo;
    salvaMazzo(mazzo);
    disegna();
  }

  function mostraAiuto() {
    const scelto = $('[name=aiuto-seme]:checked + span');
    $('#aiuto-scelto').replaceChildren(...scelto.cloneNode(true).childNodes);
  }

  function disegna() {
    const s = leggiScheda();
    if (!inCorso && annullabile && annullabile.dopo !== firma()) annullabile = null;
    $('#annulla-prova').hidden = !annullabile || inCorso;
    $('#nuova-prova').hidden = !$('#esito').firstChild;
    for (const r of document.querySelectorAll('[name=briscola]')) r.checked = r.value === mazzo.briscola;
    $('#stato-carte').textContent = mazzo.carte.length;
    $('#stato-assi').textContent = `${assiUsciti(mazzo)}/4`;
    $('#stato-fastidio').textContent = `${s.fastidio}/4`;
    $('#stato-spocchia').textContent = `${s.spocchia}/4`;
    $('#avviso-briscola').hidden = Boolean(mazzo.briscola);
    for (const id of ['#estrai', '#estrai-senza', '#estrai-pennichella']) $(id).disabled = !mazzo.briscola;
    $('#scenata-subito').disabled = !s.scenata;
    for (const id of ['#senza-briscola', '#scegli-briscola']) $(id).hidden = Boolean(mazzo.briscola) || Boolean($('#esito-pennichella').firstChild);
  }

  function mostra(titolo, ...contenuto) {
    const box = el('div', '', 'riquadro');
    box.append(el('h3', titolo), ...contenuto);
    $('#esito').replaceChildren(box);
    box.scrollIntoView({ block: 'nearest' });
  }

  const applica = ({ scheda, pennichella }) => aggiorna(scheda, pennichella);

  const aiutoScelto = () => $('[name=aiuto-seme]:checked').value;

  function scegliAiuto(seme) {
    $(`[name=aiuto-seme][value="${seme}"]`).checked = true;
    mostraAiuto();
  }

  // Estrae, usando la briscola di prima dell'eventuale rimescolata. Il seme in più vale una volta sola.
  function estraiCarta(aiuto = aiutoScelto()) {
    const briscole = [mazzo.briscola, aiuto];
    scegliAiuto('');
    const estratta = pesca(mazzo);
    cambiaMazzo(estratta.mazzo);
    return { ...estratta, briscole, aiuto };
  }

  // 2. Si può annullare l'ultima prova, finché scheda e mazzo non cambiano da un'altra parte.
  const GIOCO = ['fastidio', 'spocchia', 'scenate', 'scenata', 'pettegolezzo', 'necrologio', 'sagge'];
  let annullabile = null;
  let inCorso = false;
  const gioco = () => Object.fromEntries(GIOCO.map((k) => [k, leggiScheda()[k]]));
  const firma = () => JSON.stringify([gioco(), mazzo]);

  function inizia() {
    inCorso = true;
    annullabile = { scheda: gioco(), mazzo, aiuto: aiutoScelto() };
  }

  function chiudi() {
    inCorso = false;
    if (annullabile) annullabile.dopo = firma();
    disegna();
  }

  function annulla() {
    const { scheda, mazzo: prima, aiuto } = annullabile;
    annullabile = null;
    $('#esito').replaceChildren();
    cambiaMazzo(prima);
    scegliAiuto(aiuto);
    aggiorna({ ...leggiScheda(), ...scheda });
  }

  const verdetto = (successo, testo) => el('p', testo, `verdetto ${successo ? 'successo' : 'fallimento'}`);

  // Lamento o Scenata ribaltano il fallimento: il riquadro diventa verde.
  function diventaSuccesso(testo) {
    $('#esito .verdetto').replaceWith(verdetto(true, testo));
  }

  // Dopo un successo gli altri rimedi al fallimento non servono più.
  const chiudiScelte = () => { for (const x of document.querySelectorAll('#esito button')) x.disabled = true; };

  function faiScenata(b) {
    if (!leggiScheda().scenata) return;
    chiudiScelte();
    diventaSuccesso('Scenata: la prova è un successo.');
    applica(regole.faiScenata(leggiScheda()));
  }

  function estrai(seme) {
    const { carta, briscole, rimescolato, aiuto } = estraiCarta(seme);
    const e = regole.esitoCarta(carta, briscole);
    const righe = [immagineCarta(carta),
      verdetto(e.successo, `${e.briscola ? 'Di briscola' : 'Non di briscola'}: ${e.successo ? 'successo' : 'fallimento'}.`)];
    if (e.spocchia) righe.push(el('p', `Spocchia +${e.spocchia}.`));
    if (e.fastidio) righe.push(el('p', `Fastidio +${e.fastidio}.`));
    if (e.gossip) righe.push(el('p', 'Dichiara un Pettegolezzo vero. Puoi cambiare la briscola con il seme di uno scarto: avvisa il tavolo.'));
    if (e.sagge) righe.push(el('p', 'Parole Sagge segnate sulla scheda.'));
    if (e.necrologio) righe.push(el('p', 'Necrologio segnato sulla scheda.'));
    if (rimescolato) righe.push(el('p', 'Usciti i 4 assi: mazzo rimescolato. Scegli la nuova briscola.'));

    if (e.bulla) {
      righe.push(bottone('Mi bullo (Spocchia +1)', 'stella', (b) => {
        b.disabled = true;
        applica(regole.impostaSpocchia(leggiScheda(), leggiScheda().spocchia + 1));
      }));
    }
    if (e.lamento) {
      righe.push(bottone('Mi lamento: diventa un successo', 'voce', (b) => {
        chiudiScelte();
        diventaSuccesso('Successo.');
      }));
    }
    if (e.riestrai) {
      righe.push(bottone('Mi lamento ed estraggo di nuovo', 'prova', (b) => {
        if (mazzo.briscola) {
          b.disabled = true;
          estrai(aiuto);
        } else if (!b.nextElementSibling?.matches('.nota')) b.after(el('p', 'Prima scegli la briscola.', 'nota'));
      }));
    }
    if (e.sproloquio) {
      righe.push(bottone('Tema dello Sproloquio', 'tema', async (b) => {
        b.disabled = true;
        try {
          const temi = await (await fetch('data/temi.json')).json();
          b.after(el('p', `Parla solo di: ${scegli(temi)}.`));
        } catch {
          b.disabled = false;
        }
      }));
    }

    mostra(carta.nome, ...righe);
    const dopo = regole.applicaEsito(leggiScheda(), e);
    applica(dopo);
    // Con la Pennichella la prova finisce lì.
    if (dopo.pennichella) return chiudiScelte();

    // Dopo l'esito: il Fastidio appena preso può aver sbloccato la Scenata.
    if (!e.successo && !e.senzaScenata && leggiScheda().scenata) {
      $('#esito .riquadro').append(bottone('Fai la Scenata: successo', 'evento', faiScenata));
    }
  }

  const prova = (id, azione) => $(id).addEventListener('click', () => { inizia(); azione(); chiudi(); });
  prova('#estrai', () => estrai());
  prova('#estrai-senza', () => {
    const { scheda, pennichella } = regole.aumentaFastidio(leggiScheda(), 2);
    $('#esito').replaceChildren();
    aggiorna(scheda, pennichella);
    // Se scatta la Pennichella, l'Anziano dorme e non fa la prova.
    if (!pennichella) estrai();
  });
  prova('#scenata-subito', () => {
    mostra('Scenata!', verdetto(true, 'Successo automatico.'), el('p', 'Senza estrarre. Descrivila a dovere.'));
    applica(regole.faiScenata(leggiScheda()));
  });
  prova('#aiuta', () => {
    mostra('Aiuto', el('p', 'Fastidio +1. Puoi scegliere un seme in più per chi estrae. Poi segna il Fastidio o la Spocchia che la sua carta indica.'));
    applica(regole.aumentaFastidio(leggiScheda(), 1));
  });
  // I pulsanti dentro l'esito fanno parte della stessa prova.
  $('#esito').addEventListener('click', (e) => { if (e.target.closest('button')) inCorso = true; }, true);
  $('#esito').addEventListener('click', (e) => { if (e.target.closest('button')) chiudi(); });
  $('#annulla-prova').addEventListener('click', annulla);
  // Torna su senza estrarre: prima si sceglie seme in più e tipo di estrazione.
  $('#nuova-prova').addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'smooth' });
    $('#estrai').focus({ preventScroll: true });
  });
  $('#rimescola').addEventListener('click', async () => {
    if (await conferma('Rimettere tutte le carte nel mazzo?')) cambiaMazzo(nuovoMazzo(mazzo.briscola));
  });
  for (const r of document.querySelectorAll('[name=briscola]')) {
    r.addEventListener('change', () => cambiaMazzo({ ...mazzo, briscola: r.value }));
  }

  // Un <select> non può mostrare immagini: il menu è un <details> con dei radio.
  for (const r of document.querySelectorAll('[name=aiuto-seme]')) {
    r.addEventListener('change', mostraAiuto);
    // Il clic da tastiera (frecce) ha detail 0: il menu resta aperto.
    r.addEventListener('click', (e) => { if (e.detail) $('#aiuto-seme').open = false; });
  }
  const menu = $('#aiuto-seme');
  menu.addEventListener('keydown', (e) => {
    if (!menu.open || (e.key !== 'Escape' && !(e.key === 'Enter' && e.target.matches('input')))) return;
    e.preventDefault();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  // Si chiude toccando fuori o uscendo con Tab.
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
  mostraAiuto();

  $('#scegli-briscola').addEventListener('click', () => {
    finestra.close();
    location.hash = '#prova';
  });

  $('#estrai-pennichella').addEventListener('click', () => {
    const { carta, briscole, rimescolato } = estraiCarta();
    $('#estrai-pennichella').disabled = true;
    const ricordo = briscole.includes(carta.seme) ? 'Di briscola: ricordi tutto.' : 'Non di briscola: hai dimenticato quasi tutto.';
    const box = el('div', '', 'riquadro');
    box.append(el('h3', carta.nome), immagineCarta(carta), verdetto(briscole.includes(carta.seme), ricordo));
    if (rimescolato) box.append(el('p', 'Mazzo rimescolato: scegli la nuova briscola.'));
    $('#esito-pennichella').replaceChildren(box);
  });

  return {
    disegna,
    apriPennichella() {
      scegliAiuto('');
      $('#esito-pennichella').replaceChildren();
      disegna();
      if (!finestra.open) finestra.showModal();
    },
  };
}
