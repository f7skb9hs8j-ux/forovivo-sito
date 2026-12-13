# Foro Vivo · il sito

Il sito del ristorante **Foro Vivo** a Pompei, a due passi dagli Scavi.
È una sola pagina (`index.html`), senza programmi da installare, in italiano e in inglese.

![Anteprima](anteprima.jpg)

## Cosa c'è dentro

| Parte | Cosa fa |
|---|---|
| **La storia in 3D** | Sei capitoli che scorrono come un film: Pompei → Fuoco → Cuore → Superior → Forno → Tavola. È un mondo 3D vero (three.js): si apre al buio tra le rovine di Pompei in controluce (l'arco d'ingresso, le case, il Foro e il Tempio), la luce sale e la telecamera entra sotto l'arco, vola tra le colonne del Foro, sale sul Vesuvio, entra nella lava, scende sulla Prosciutto Superior (prosciutto, fior di latte, crema e granella di pistacchio, tutto in 3D) e arriva al forno a legna. Nei cambi di scena c'è un colpo di zoom con scie di luce, e i titoli entrano lettera per lettera. Se il telefono fatica, abbassa da solo la qualità; se non regge il 3D, si vede la versione disegnata. Può diventare anche un video vero (vedi sotto). |
| **La giostra delle pizze** | Un anello 3D con le 10 pizze del menù, disegnate una per una con i loro ingredienti (`js/pizze.js`). Gira con lo scroll, col dito o con le frecce; davanti c'è sempre una pizza con nome e ingredienti. Per cambiare una ricetta basta modificare `RICETTE` in `js/pizze.js`. |
| **I numeri** | Stelle e recensioni su Google, piatti in carta, vini. |
| **Il menù** | Una scheda per sezione, che scorre di lato. I piatti sono quelli del gestionale. |
| **La carta dei vini** | Filtri per bollicine, bianchi, rosati e rossi; «anche al calice» dove serve. |
| **Al bancone** | Caffetteria, spina, spritz, dopo cena, bibite. |
| **Dove siamo** | Chiama, WhatsApp, indicazioni, orari. |

## Le cose da cambiare più spesso

Sono tutte in cima allo script, in `index.html`:

- **`CONTATTI`**: telefono, WhatsApp, indirizzo e orari. Quando scrivi un numero, il pulsante compare da solo; se resta vuoto, il pulsante non si vede.
- **`MENU`**: sezioni e piatti, ognuno con nome, descrizione in italiano e in inglese.
- **`VINI`**: tipo, nome, regione e `true` se si serve anche al calice.
- **`BAR`**: le righe della sezione Al bancone.

Le stelle e le recensioni sono nei numeri `data-conta` della sezione «Numeri»: vanno aggiornati a mano ogni tanto.

## Mettere il video vero nella storia

1. Prepara le clip: le istruzioni, con le descrizioni da dare all'intelligenza artificiale o le riprese da fare col telefono, sono in [`docs/video-ia-istruzioni.md`](docs/video-ia-istruzioni.md).
2. Con `ffmpeg` installato, lancia:
   ```
   strumenti/fotogrammi.sh clip1.mp4 clip2.mp4 clip3.mp4 clip4.mp4 clip5.mp4
   ```
   Lo script mette i fotogrammi in `storia/` e aggiorna da solo `index.html`.
3. Carica le modifiche: il disegno lascia il posto alle immagini, i testi restano sopra.

## La scena 3D

Il sorgente è `js/scena3d.js`; il sito carica la versione compatta `js/scena3d.min.js`.
Dopo una modifica al sorgente: `npm install` (una volta sola) e poi `npm run scena`.

## Pubblicazione

Ogni modifica caricata su `main` viene **provata** (computer e telefono, italiano e inglese) e, se la prova passa, **pubblicata da sola** su GitHub Pages (`.github/workflows/pubblica.yml`).

La prima volta va acceso una volta: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Per provare in locale: `node prove/prova.js` (serve Playwright).

## Ancora da fare

- Telefono, WhatsApp, indirizzo e orari in `CONTATTI`.
- Le foto o il video veri.
- I prezzi nel menù, se si vogliono.
- Quando c'è l'indirizzo definitivo del sito (per esempio forovivo.it), scrivere l'indirizzo completo di `anteprima.jpg` in `og:image`, così l'anteprima compare quando il link viene condiviso su WhatsApp.
