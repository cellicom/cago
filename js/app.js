import { conferma } from './conferma.js';
import * as regole from './regole.js';
import { VUOTA, pulisci, carica, salva } from './stato.js';
import { avviaPagine } from './pagine.js';
import { avviaProva } from './prova.js';
import { avviaImpostazioni } from './impostazioni.js';

const $ = (selettore) => document.querySelector(selettore);
const modulo = $('#modulo');
const pennichella = $('#pennichella');
let scheda = carica();
let persistenza = false;

function avvisa(testo) {
  $('#avviso').textContent = testo;
  $('#avviso').hidden = !testo;
}

function disegna() {
  for (const campo of modulo.elements) {
    if (!(campo.name in VUOTA)) continue;
    if (campo.type === 'checkbox') campo.checked = scheda[campo.name];
    // Non si riscrive un campo invariato, per non spostare il cursore.
    else if (campo.value !== scheda[campo.name]) campo.value = scheda[campo.name];
  }
  for (const gruppo of modulo.querySelectorAll('[data-contatore]')) {
    gruppo.querySelectorAll('.caselle input').forEach((c, i) => { c.checked = i < scheda[gruppo.dataset.contatore]; });
  }
  const nome = [scheda.nome, scheda.soprannome && `"${scheda.soprannome}"`, scheda.cognome].filter(Boolean).join(' ') || 'Nuovo Anziano';
  $('#riepilogo-nome').textContent = $('#home-nome').textContent = $('#fronte-nome').textContent = nome;
  for (const el of document.querySelectorAll('[data-tratto]')) el.textContent = scheda[el.dataset.tratto] || '—';
  $('#home-fastidio').textContent = $('#fronte-fastidio').textContent = `${scheda.fastidio}/${regole.PIENO}`;
  $('#home-spocchia').textContent = $('#fronte-spocchia').textContent = `${scheda.spocchia}/${regole.PIENO}`;
  $('#home-scenate').textContent = $('#fronte-scenate').textContent = `${scheda.scenate}/${regole.SCENATE_MAX}`;
  $('#home-stati').textContent = [scheda.scenata && 'Scenata!', scheda.pettegolezzo && 'Pettegolezzo!', scheda.necrologio && 'Necrologio', scheda.sagge && 'Parole Sagge'].filter(Boolean).join(' · ');
  for (const img of [$('#foto'), $('#foto-home'), $('#foto-fronte')]) {
    img.hidden = !scheda.foto;
    if (scheda.foto) img.src = scheda.foto;
  }
  const senzaAnziano = vuoto();
  $('#home-vuota').hidden = !senzaAnziano;
  $('#cartella').hidden = senzaAnziano;
  $('#home').classList.toggle('vuota', senzaAnziano);
  $('.riepilogo').hidden = senzaAnziano;
  $('#in-sospeso').hidden = !regole.inSospeso(scheda);
  $('#fai-scenata').disabled = !scheda.scenata;
  $('#usa-pettegolezzo').disabled = !scheda.pettegolezzo;
  mostraFrontespizio();
  prova.disegna();
}

const vuoto = () => ['nome', 'soprannome', 'cognome', 'ex', 'pensione', 'hobby'].every((k) => !scheda[k]);

// In alto, fisso, dove serve avere l'Anziano sott'occhio.
function mostraFrontespizio() {
  $('#frontespizio').hidden = !['prova', 'generatori'].includes(pagina) || (pagina === 'generatori' && vuoto());
}

function aggiorna(nuova, daRisolvere = false) {
  scheda = nuova;
  // Chiede al browser di non cancellare i dati quando lo spazio scarseggia.
  if (!persistenza) navigator.storage?.persist?.().catch(() => {});
  persistenza = true;
  avvisa(salva(scheda) ? '' : 'Salvataggio non riuscito: esporta la scheda per non perderla.');
  disegna();
  if (daRisolvere) prova.apriPennichella();
}

const imposta = {
  fastidio: regole.impostaFastidio,
  spocchia: regole.impostaSpocchia,
  scenate: (s, n) => ({ scheda: { ...s, scenate: n } }),
};

for (const gruppo of modulo.querySelectorAll('[data-contatore]')) {
  const nome = gruppo.dataset.contatore;
  const quante = nome === 'scenate' ? regole.SCENATE_MAX : regole.PIENO;
  for (let n = 1; n <= quante; n++) {
    const casella = document.createElement('input');
    casella.type = 'checkbox';
    casella.setAttribute('aria-label', `${nome} ${n}`);
    casella.addEventListener('change', () => {
      const esito = imposta[nome](scheda, casella.checked ? n : n - 1);
      aggiorna(esito.scheda, esito.pennichella);
    });
    gruppo.querySelector('.caselle').append(casella);
  }
}

$('#avviso').addEventListener('click', () => avvisa(''));
modulo.addEventListener('submit', (e) => e.preventDefault());
modulo.addEventListener('input', ({ target }) => {
  if (!(target.name in VUOTA)) return;
  aggiorna({ ...scheda, [target.name]: target.type === 'checkbox' ? target.checked : target.value });
});

$('#fai-scenata').addEventListener('click', () => {
  const esito = regole.faiScenata(scheda);
  aggiorna(esito.scheda, esito.pennichella);
});
$('#usa-pettegolezzo').addEventListener('click', () => aggiorna(regole.usaPettegolezzo(scheda)));
$('#risolvi').addEventListener('click', () => { pennichella.close(); aggiorna(regole.risolviPennichella(scheda)); });
$('#annulla').addEventListener('click', () => pennichella.close());
$('#in-sospeso').addEventListener('click', () => prova.apriPennichella());

// La foto si riduce prima di salvarla: localStorage tiene pochi MB.
async function impostaFoto(origine) {
  try {
    const immagine = await createImageBitmap(await origine);
    const scala = Math.min(1, 480 / Math.max(immagine.width, immagine.height));
    const tela = document.createElement('canvas');
    tela.width = Math.round(immagine.width * scala);
    tela.height = Math.round(immagine.height * scala);
    tela.getContext('2d').drawImage(immagine, 0, 0, tela.width, tela.height);
    aggiorna({ ...scheda, foto: tela.toDataURL('image/jpeg', 0.8) });
  } catch {
    avvisa('Immagine non leggibile.');
  }
}

const scarica = (src) => fetch(src).then((r) => {
  if (!r.ok) throw new Error(r.status);
  return r.blob();
});

$('#apri-avatar').addEventListener('click', () => $('#avatar').showModal());
$('#da-file').addEventListener('click', () => { $('#avatar').close(); $('#scegli-foto').click(); });
$('#da-esempi').addEventListener('click', () => { $('#avatar').close(); $('#esempi').showModal(); });
$('#scegli-foto').addEventListener('change', ({ target }) => {
  const [file] = target.files;
  target.value = '';
  if (file) impostaFoto(file);
});
for (const b of document.querySelectorAll('[data-avatar]')) {
  b.addEventListener('click', () => {
    $('#esempi').close();
    impostaFoto(scarica(b.querySelector('img').getAttribute('src')));
  });
}

$('#esporta').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(scheda)], { type: 'application/json' }));
  link.download = `scheda-${scheda.nome || 'anziano'}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

$('#importa').addEventListener('change', async ({ target }) => {
  const [file] = target.files;
  target.value = '';
  if (!file) return;
  try {
    const nuova = pulisci(JSON.parse(await file.text()));
    if (Object.keys(VUOTA).every((k) => nuova[k] === VUOTA[k])) throw new Error('nessun dato');
    if (await conferma('Sostituire la scheda attuale con quella importata?')) aggiorna(nuova);
  } catch {
    avvisa('File non valido: non è una scheda.');
  }
});

$('#nuova').addEventListener('click', async () => {
  if (await conferma('Cancellare la scheda attuale?')) aggiorna({ ...VUOTA });
});

let pagina = '';
function naviga() {
  const voluta = location.hash.slice(1);
  const pagine = [...document.querySelectorAll('main > section')];
  const id = pagine.some((p) => p.id === voluta) ? voluta : 'home';
  for (const p of pagine) p.hidden = p.id !== id;
  scrollTo(0, 0);
  // Le Regole stanno dentro le Impostazioni, ma da Prova si torna a Prova.
  if (id === 'regole' && pagina !== 'regole') {
    const daProva = pagina === 'prova';
    $('#ritorno').hash = daProva ? '#prova' : '#impostazioni';
    $('#ritorno').textContent = daProva ? '‹ Prova' : '‹ Impostazioni';
  }
  pagina = id;
  mostraFrontespizio();
  $('#aiuto-regole').hidden = id !== 'prova';
  $('#sezione').textContent = { home: 'Home', scheda: 'Scheda', prova: 'Prova', generatori: 'Genera', impostazioni: 'Impostazioni', regole: 'Regole' }[id];
  const voce = id === 'regole' ? $('#ritorno').hash.slice(1) : id;
  for (const a of document.querySelectorAll('nav a')) {
    if (a.hash === `#${voce}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}
async function usaComeScheda(campi, avatar) {
  const vuota = Object.keys(VUOTA).every((k) => scheda[k] === VUOTA[k]);
  if (!vuota && !await conferma('Sostituire tutta la scheda attuale, note e foto comprese?')) return;
  aggiorna({ ...VUOTA, ...campi });
  location.hash = '#scheda';
  if (avatar) await impostaFoto(scarica(avatar));
}

// Cambia solo Ex, pensione e hobby: il resto della scheda resta.
async function usaDescrittori(campi) {
  if (!await conferma('Sostituire Ex, pensione e hobby della scheda con questi?')) return;
  aggiorna({ ...scheda, ...campi });
  location.hash = '#scheda';
}

$('#crea-anziano').addEventListener('click', () => {
  $('[name=vista-scheda][data-mostra="2"]').checked = true;
  location.hash = '#scheda';
});
$('#genera-anziano').addEventListener('click', () => {
  $('[name=vista-genera][data-mostra="1"]').checked = true;
  location.hash = '#generatori';
  // Dopo il cambio pagina, così il risultato resta in vista.
  setTimeout(() => $('[data-genera=anziano]').click());
});

const prova = avviaProva(() => scheda, aggiorna);
avviaPagine(usaComeScheda, usaDescrittori);
avviaImpostazioni();
addEventListener('hashchange', naviga);
naviga();
disegna();

// Installazione e uso offline (servono HTTPS o localhost).
navigator.serviceWorker?.register('sw.js').catch(() => {});
// Il browser non sempre propone l'installazione (iPhone, Firefox...): in quel caso si spiega come fare.
let proposta = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  proposta = e;
  $('#aiuto-installa').hidden = true;
});
$('#installa').hidden = matchMedia('(display-mode: standalone)').matches;
$('#installa').addEventListener('click', () => {
  if (proposta) {
    proposta.prompt();
    proposta = null; // si può usare una volta sola
    return;
  }
  $('#aiuto-installa').textContent = 'Apri il menu del browser e scegli "Installa app" o "Aggiungi a schermata Home". Su iPhone: tasto Condividi, poi "Aggiungi alla schermata Home". Se l\'hai già installata, non serve.';
  $('#aiuto-installa').hidden = false;
});
