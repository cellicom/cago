# C.A.G.O.

<p align="center"><img src="img/icone/icona-192.png" alt="Logo di C.A.G.O." width="160"></p>

**Companion Aggiornato per Green Oaks.** App web da telefono che aiuta a giocare a **Green Oaks**, il gioco di ruolo in cui si interpretano gli anziani di una casa di riposo. Serve il manuale: l'app non lo sostituisce.

## Cosa fa

- **Home:** riepilogo dell'Anziano (tocca per aprire la scheda) e cartella clinica casuale. Senza scheda, propone di crearne o generarne uno.
- **Frontespizio:** in Prova e Genera, un riquadro fisso in alto mostra l'Anziano (foto, nome, Ex, pensione, hobby e contatori) e apre la scheda.
- **Scheda:** in tre sezioni (Stato, Anagrafica, Note): Fastidio, Spocchia, Scenate, Necrologio, Parole Sagge, Ex, pensione, hobby e note. La foto si carica dal dispositivo o si sceglie tra 12 ritratti. Si salva da sola e si può esportare, importare o ricominciare.
- **Prova:** mazzo personale da 40 carte, briscola scelta a mano, seme in più quando qualcuno aiuta. Estrazione con o senza Descrittore, Scenata, lamento, Sproloquio e Pennichella. Gli esiti si applicano alla scheda e l'ultima prova si può annullare.
- **Genera:** anziano, descrittori, carta, tema, evento e pettegolezzo casuali; elenco dei residenti e raccolta di dicerie, entrambi con ricerca. Anziani e descrittori generati si possono copiare sulla scheda.
- **Regole:** esiti delle carte, FAQ e regole opzionali. Si aprono dalle Impostazioni o dal "?" nella Prova.
- **Impostazioni:** schermo sempre acceso, tipo di carte, download delle immagini, Regole, About, Licenze, installazione e cancellazione di tutti i dati.

La campanella in alto apre le notifiche.

## Tipo di carte

| Tema | Immagini | Cartella |
| --- | --- | --- |
| **Custom** (predefinito) | generate con Gemini | `img/temi/custom/` |
| **Vintage** | generate con Gemini | `img/temi/vintage/` |
| **Dal Negro** | mazzo siciliano di Dal Negro | `img/temi/dal-negro/` |

Ogni tema ha `carte/carta-0.jpg` … `carta-39.jpg` (denari, coppe, bastoni, spade; per ogni seme asso, 2-7, donna, cavallo, re) e `semi/seme-<seme>.png`.

## Offline e dati

L'app si può installare e funziona offline. L'app e i contenuti si salvano da soli. Le immagini di carte e ritratti si salvano tutte insieme con "Download immagini" nelle Impostazioni; senza, offline si vedono solo quelle già visualizzate.

Non c'è un server: i dati restano nel browser del dispositivo. "Cancella tutti i dati" elimina scheda, mazzo, preferenze e immagini scaricate. Si perde tutto anche cancellando i dati del sito, quindi conviene esportare la scheda.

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
index.html               schermate e icone SVG
css/app.css              stile
js/app.js                scheda, navigazione e installazione
js/pagine.js             Home, Genera, Regole, About e notifiche
js/prova.js              schermata Prova
js/impostazioni.js       schermo acceso, tipo di carte, download e cancellazione
js/regole.js             contatori ed esiti delle carte
js/mazzo.js              mazzo e rimescolata
js/generatori.js         carte, estrazioni casuali e ricerca
js/stato.js              salvataggio della scheda
js/tema.js               tema delle carte
js/immagini.js           elenco delle immagini da scaricare
js/conferma.js           finestra di conferma Sì/No
js/icona.js              icone dei pulsanti creati dal codice
js/versione.js           versione, scritta dall'hook di git
sw.js                    uso offline
data/                    contenuti in JSON
img/                     temi delle carte, ritratti e icone dell'app
test/                    test (node --test)
```

## Modificare i contenuti

Temi, eventi, personaggi, pettegolezzi, FAQ e regole opzionali sono nei file in `data/` e si modificano senza toccare il codice. Nelle FAQ `[testo|voce]` crea un rimando a un'altra voce.

Gli esiti delle carte mostrati in "Regole" sono scritti in `index.html`. Quelli applicati alla scheda sono in `js/regole.js`. Se cambia una regola, vanno aggiornati entrambi.

Un nuovo file in `css`, `js`, `data` o `img/icone` va aggiunto all'elenco in `sw.js`. Le immagini di temi e ritratti stanno invece in `js/immagini.js`: un nuovo tema si aggiunge a `TEMI` in `js/tema.js` e alle scelte in `index.html`. Un test segnala i file mancanti.

## Scelte sulle regole

Dove il manuale non è chiaro o è in contraddizione, l'app si comporta così:

- Le Parole Sagge scattano con l'asso di briscola.
- Quando il Fastidio arriva a 4 si segna "Scenata!" e il contatore torna a 0. I punti in eccesso vanno persi.
- Risolta la Pennichella si azzerano Fastidio, Scenata e Scenate fatte.
- Il Pettegolezzo dell'asso di briscola si dichiara subito e non azzera la Spocchia.
- Se la Pennichella scatta con la penalità per la mancanza di un Descrittore, la prova non si fa.
- Contano i quattro assi usciti dal proprio mazzo.
- Chi aiuta segna a mano il Fastidio o la Spocchia indicati dalla carta.

## Licenza

Il codice è di [cellicom](https://linktr.ee/cellicom), con licenza [PolyForm Noncommercial 1.0.0](LICENSE.md): si può usare, modificare e ridistribuire, ma non a scopo commerciale. Chi lo ridistribuisce deve includere la licenza e la riga `Required Notice:` in cima al file.

Se usi C.A.G.O. o parti del suo codice, è gradita una citazione o un ringraziamento con il link a <https://github.com/cellicom/cago>. È una richiesta, non un obbligo ulteriore.

La licenza del codice non copre i contenuti di Green Oaks né le immagini delle carte: vedi i Crediti.

## Crediti

Green Oaks è un gioco di Roberto de Lula, pubblicato da Fumble srls. Questa app è un aiuto al gioco, creata da [cellicom](https://linktr.ee/cellicom). Parte dei contenuti deriva dall'app companion originale, di cui codice e grafica non sono stati riusati.

I contenuti di Green Oaks sono distribuiti con licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it). L'app li adatta e li amplia: testi originali e aggiunte (le regole e i dati in `data/`) si condividono con la stessa licenza, citando gli autori e non a scopo commerciale. Questa licenza non copre il codice né le immagini delle carte.

Le immagini in `img/temi/dal-negro/` riproducono il mazzo siciliano di Dal Negro (Treviso), che ne detiene i diritti. L'app non è affiliata a Dal Negro. Le carte Custom e Vintage sono generate con Gemini.
