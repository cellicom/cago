import * as regole from './regole.js';
import { pesca, nuovoMazzo, assiUsciti, caricaMazzo, salvaMazzo } from './mazzo.js';
import { scegli } from './generatori.js';

const $ = (selettore) => document.querySelector(selettore);

function el(tag, testo = '', classe = '') {
  const nodo = document.createElement(tag);
  nodo.textContent = testo;
  if (classe) nodo.className = classe;
  return nodo;
}

function bottone(testo, azione) {
  const b = el('button', testo);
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

  function disegna() {
    const s = leggiScheda();
    for (const r of document.querySelectorAll('[name=briscola]')) r.checked = r.value === mazzo.briscola;
    $('#stato-prova').textContent = `Carte nel mazzo: ${mazzo.carte.length}. Assi usciti: ${assiUsciti(mazzo)}. `
      + `Fastidio ${s.fastidio}/4, Spocchia ${s.spocchia}/4.${mazzo.briscola ? '' : ' Scegli la briscola.'}`;
    for (const id of ['#estrai', '#estrai-senza', '#estrai-pennichella']) $(id).disabled = !mazzo.briscola;
    $('#scenata-subito').disabled = !s.scenata;
  }

  function mostra(titolo, ...contenuto) {
    const box = el('div', '', 'riquadro');
    box.append(el('h3', titolo), ...contenuto);
    $('#esito').replaceChildren(box);
    box.scrollIntoView({ block: 'nearest' });
  }

  const applica = ({ scheda, pennichella }) => aggiorna(scheda, pennichella);

  // Estrae, usando la briscola di prima dell'eventuale rimescolata.
  function estraiCarta() {
    const briscole = [mazzo.briscola, $('#aiuto-seme').value];
    const estratta = pesca(mazzo);
    cambiaMazzo(estratta.mazzo);
    return { ...estratta, briscole };
  }

  // Dopo un successo gli altri rimedi al fallimento non servono più.
  const chiudiScelte = () => { for (const x of document.querySelectorAll('#esito button')) x.disabled = true; };

  function faiScenata(b) {
    if (!leggiScheda().scenata) return;
    chiudiScelte();
    b.after(el('p', 'Scenata: la prova è un successo.'));
    applica(regole.faiScenata(leggiScheda()));
  }

  function estrai() {
    const { carta, briscole, rimescolato } = estraiCarta();
    const e = regole.esitoCarta(carta, briscole);
    const righe = [el('p', String(carta.valore), `carta ${carta.seme}`),
      el('p', `${e.briscola ? 'Di briscola' : 'Non di briscola'}: ${e.successo ? 'successo' : 'fallimento'}.`)];
    if (e.spocchia) righe.push(el('p', `Spocchia +${e.spocchia}.`));
    if (e.fastidio) righe.push(el('p', `Fastidio +${e.fastidio}.`));
    if (e.gossip) righe.push(el('p', 'Dichiara un Pettegolezzo vero. Puoi cambiare la briscola con il seme di uno scarto: avvisa il tavolo.'));
    if (e.sagge) righe.push(el('p', 'Parole Sagge segnate sulla scheda.'));
    if (e.necrologio) righe.push(el('p', 'Necrologio segnato sulla scheda.'));
    if (rimescolato) righe.push(el('p', 'Usciti i 4 assi: mazzo rimescolato. Scegli la nuova briscola.'));

    if (e.bulla) {
      righe.push(bottone('Mi bullo (Spocchia +1)', (b) => {
        b.disabled = true;
        applica(regole.impostaSpocchia(leggiScheda(), leggiScheda().spocchia + 1));
      }));
    }
    if (e.lamento) {
      righe.push(bottone('Mi lamento: diventa un successo', (b) => {
        chiudiScelte();
        b.after(el('p', 'Successo.'));
      }));
    }
    if (e.riestrai) {
      righe.push(bottone('Mi lamento ed estraggo di nuovo', (b) => {
        b.disabled = true;
        if (mazzo.briscola) estrai();
        else b.after(el('p', 'Prima scegli la briscola.'));
      }));
    }
    if (e.sproloquio) {
      righe.push(bottone('Tema dello Sproloquio', async (b) => {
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
      $('#esito .riquadro').append(bottone('Fai la Scenata: successo', faiScenata));
    }
  }

  $('#estrai').addEventListener('click', estrai);
  $('#estrai-senza').addEventListener('click', () => {
    const { scheda, pennichella } = regole.aumentaFastidio(leggiScheda(), 2);
    $('#esito').replaceChildren();
    aggiorna(scheda, pennichella);
    // Se scatta la Pennichella, l'Anziano dorme e non fa la prova.
    if (!pennichella) estrai();
  });
  $('#scenata-subito').addEventListener('click', () => {
    mostra('Scenata!', el('p', 'Successo automatico, senza estrarre. Descrivila a dovere.'));
    applica(regole.faiScenata(leggiScheda()));
  });
  $('#aiuta').addEventListener('click', () => {
    mostra('Aiuto', el('p', 'Fastidio +1. Puoi scegliere un seme in più per chi estrae. Poi segna il Fastidio o la Spocchia che la sua carta indica.'));
    applica(regole.aumentaFastidio(leggiScheda(), 1));
  });
  $('#rimescola').addEventListener('click', () => {
    if (confirm('Rimettere tutte le carte nel mazzo?')) cambiaMazzo(nuovoMazzo(mazzo.briscola));
  });
  for (const r of document.querySelectorAll('[name=briscola]')) {
    r.addEventListener('change', () => cambiaMazzo({ ...mazzo, briscola: r.value }));
  }

  $('#estrai-pennichella').addEventListener('click', () => {
    const { carta, briscole, rimescolato } = estraiCarta();
    $('#estrai-pennichella').disabled = true;
    const ricordo = briscole.includes(carta.seme) ? 'è di briscola, ricordi tutto.' : 'non è di briscola, hai dimenticato quasi tutto.';
    $('#esito-pennichella').textContent = `${carta.nome}: ${ricordo}${rimescolato ? ' Mazzo rimescolato: scegli la nuova briscola.' : ''}`;
  });

  return {
    disegna,
    apriPennichella() {
      $('#aiuto-seme').value = '';
      $('#esito-pennichella').textContent = '';
      disegna();
      if (!finestra.open) finestra.showModal();
    },
  };
}
