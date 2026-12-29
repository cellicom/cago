const CHIAVE = 'villa-pennichella:scheda';

export const VUOTA = Object.freeze({
  nome: '', soprannome: '', cognome: '', ex: '', pensione: '', hobby: '', circolo: '',
  pettegolezzi: '', note: '', foto: '',
  fastidio: 0, spocchia: 0, scenate: 0,
  scenata: false, pettegolezzo: false, necrologio: false, sagge: false,
});

const MASSIMI = { fastidio: 4, spocchia: 4, scenate: 3 };

// Dati da disco o da file importato: si tengono solo campi noti e del tipo giusto.
export function pulisci(dati) {
  const s = { ...VUOTA };
  for (const k in VUOTA) {
    const v = dati?.[k];
    if (typeof v !== typeof VUOTA[k]) continue;
    s[k] = k in MASSIMI ? Math.min(MASSIMI[k], Math.max(0, Math.trunc(v) || 0)) : v;
  }
  if (!s.foto.startsWith('data:image/')) s.foto = '';
  return s;
}

export function carica() {
  let testo = null;
  try {
    testo = localStorage.getItem(CHIAVE);
    return pulisci(JSON.parse(testo));
  } catch {
    // Dati illeggibili: se ne tiene una copia prima che il prossimo salvataggio li sovrascriva.
    try { if (testo) localStorage.setItem(`${CHIAVE}:corrotta`, testo); } catch { /* memoria non disponibile */ }
    return { ...VUOTA };
  }
}

export function salva(scheda) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(scheda));
    return true;
  } catch {
    return false;
  }
}
