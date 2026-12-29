import { conferma } from './conferma.js';
const PREFISSO = 'villa-pennichella:';
const CHIAVE_SCHERMO = `${PREFISSO}schermo`;

const $ = (selettore) => document.querySelector(selettore);

export function avviaImpostazioni() {
  $('#apri-licenze').addEventListener('click', () => $('#licenze').showModal());
  const interruttore = $('#schermo');
  let blocco = null;

  async function applicaSchermo() {
    $('#avviso-schermo').textContent = '';
    if (!interruttore.checked) {
      await blocco?.release();
      blocco = null;
    } else if (document.visibilityState === 'visible' && (!blocco || blocco.released)) {
      try {
        blocco = await navigator.wakeLock.request('screen');
      } catch {
        $('#avviso-schermo').textContent = 'Il telefono non lo permette ora (per esempio con il risparmio energetico).';
      }
    }
  }

  if ('wakeLock' in navigator) {
    try { interruttore.checked = localStorage.getItem(CHIAVE_SCHERMO) === '1'; } catch { /* memoria non disponibile */ }
    interruttore.addEventListener('change', () => {
      try { localStorage.setItem(CHIAVE_SCHERMO, interruttore.checked ? '1' : '0'); } catch { /* memoria non disponibile */ }
      applicaSchermo();
    });
    // Il blocco si perde quando l'app va in secondo piano.
    document.addEventListener('visibilitychange', applicaSchermo);
    applicaSchermo();
  } else {
    interruttore.disabled = true;
    $('#avviso-schermo').textContent = 'Questo browser non lo supporta.';
  }

  $('#cancella-tutto').addEventListener('click', async () => {
    if (!await conferma('Cancellare tutti i dati? Scheda, foto, mazzo e preferenze andranno persi e non si possono recuperare.')) return;
    try {
      // Solo le chiavi dell'app: l'indirizzo può essere condiviso con altri siti.
      Object.keys(localStorage).filter((k) => k.startsWith(PREFISSO)).forEach((k) => localStorage.removeItem(k));
    } catch { /* memoria non disponibile */ }
    location.hash = '#home';
    location.reload();
  });
}
