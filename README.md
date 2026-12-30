# C.A.G.O.

**Companion Aggiornato per Green Oaks.** App web da telefono che aiuta a giocare a **Green Oaks**, il gioco di ruolo in cui si interpretano gli anziani di una casa di riposo. Serve il manuale: l'app non lo sostituisce.

## Cosa fa

- **Scheda:** dati dell'Anziano, foto, Fastidio, Spocchia, Scenate, Necrologio, Parole Sagge e note. Si salva da sola e si può esportare e importare.
- **Prova:** mazzo personale da 40 carte, briscola scelta a mano, esiti applicati alla scheda, Scenata, aiuto e Pennichella.
- **Generatori:** anziano, descrittori, carta, tema, evento e pettegolezzo casuali, elenco dei residenti con ricerca.
- **Regole:** esiti delle carte, FAQ e regole opzionali.
- **Home:** riepilogo della scheda (tocca per aprirla) e cartella clinica.
- **Impostazioni:** regole, schermo sempre acceso, cancellazione di tutti i dati, About e Licenze.

Funziona offline e si può installare: le immagini di carte e ritratti si salvano con "Download immagini" nelle Impostazioni. Non ha un server: i dati restano nel browser del dispositivo. Cancellando i dati del sito si perde la scheda, quindi conviene esportarla.

## Avvio in locale

Servono Python 3 (per il server) e Node.js (per i test). Non ci sono dipendenze da installare né passi di build.

```sh
npm start   # http://localhost:8000
npm test
```

Aprire `index.html` con un doppio clic non funziona: il browser non carica moduli e dati da `file://`.

## Versione

La versione mostrata in "Impostazioni", "About", ha il formato `AAAAMMGGHHMM` e si trova in `js/versione.js`. La aggiorna un hook di git a ogni commit. Dopo un clone va attivato una volta:

```sh
git config core.hooksPath .githooks
```

## Pubblicazione

Basta un hosting statico con HTTPS, per esempio GitHub Pages. HTTPS è necessario per l'installazione e l'uso offline.

Vanno pubblicati `index.html`, `manifest.webmanifest`, `sw.js` e le cartelle `css`, `js`, `data`, `img`. I PDF del manuale e della scheda non vanno pubblicati.

Per installare l'app:

- **Android:** pulsante "Installa l'app" in Impostazioni, oppure il menu del browser.
- **iPhone e iPad:** "Condividi", poi "Aggiungi alla schermata Home".

## Struttura

```
index.html               schermate
css/app.css              stile
js/app.js                scheda e navigazione
js/regole.js             contatori ed esiti delle carte
js/mazzo.js              mazzo e rimescolata
js/prova.js              schermata Prova
js/pagine.js             Home, Generatori, Regole
js/impostazioni.js       schermo acceso e cancellazione dei dati
js/generatori.js         estrazioni casuali e ricerca
js/stato.js              salvataggio della scheda
js/versione.js           versione, scritta dall'hook di git
sw.js                    uso offline
data/                    contenuti in JSON
test/                    test (node --test)
```

## Modificare i contenuti

Temi, eventi, personaggi, pettegolezzi, FAQ e regole opzionali sono nei file in `data/` e si modificano senza toccare il codice. Nelle FAQ `[testo|voce]` crea un rimando a un'altra voce.

Gli esiti delle carte mostrati in "Regole" sono scritti in `index.html`. Quelli applicati alla scheda sono in `js/regole.js`. Se cambia una regola, vanno aggiornati entrambi.

Un nuovo file in `css`, `js`, `data` o `img` va aggiunto all'elenco in `sw.js`. Un test segnala se manca.

## Scelte sulle regole

Dove il manuale non è chiaro o è in contraddizione, l'app si comporta così:

- Le Parole Sagge scattano con l'asso di briscola.
- Quando il Fastidio arriva a 4 si segna "Scenata!" e il contatore torna a 0. I punti in eccesso vanno persi.
- Risolta la Pennichella si azzerano Fastidio, Scenata e Scenate fatte.
- Il Pettegolezzo dell'asso di briscola si dichiara subito e non azzera la Spocchia.
- Se la Pennichella scatta con la penalità per la mancanza di un Descrittore, la prova non si fa.
- Contano i quattro assi usciti dal proprio mazzo.
- Chi aiuta segna a mano il Fastidio o la Spocchia indicati dalla carta.

## Crediti

Green Oaks è un gioco di Roberto de Lula, pubblicato da Fumble srls. Questa app è un aiuto al gioco, creata da [cellicom](https://linktr.ee/cellicom). Parte dei contenuti deriva dall'app companion originale, di cui codice e grafica non sono stati riusati.

I contenuti di Green Oaks sono distribuiti con licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it). L'app li adatta e li amplia: testi originali e aggiunte (le regole e i dati in `data/`) si condividono con la stessa licenza, citando gli autori e non a scopo commerciale. La licenza non copre il codice né le immagini delle carte.

In Impostazioni si sceglie il tipo di carte: **Custom** (predefinito) e **Vintage**, con immagini generate con Gemini, o **Dal Negro**. Stanno in `img/temi/<tema>/`; quelle in `img/temi/dal-negro/` riproducono il mazzo siciliano di Dal Negro (Treviso), che ne detiene i diritti. L'app non è affiliata a Dal Negro.
