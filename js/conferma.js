// Sostituisce confirm(): finestra con Sì e No, risolta a true solo con Sì (Esc vale No).
export function conferma(testo) {
  const finestra = document.querySelector('#conferma');
  finestra.querySelector('p').textContent = testo;
  finestra.returnValue = '';
  finestra.showModal();
  return new Promise((risolvi) => {
    finestra.addEventListener('close', () => risolvi(finestra.returnValue === 'si'), { once: true });
  });
}
