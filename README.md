# Foro Vivo · il sito

Il sito del ristorante **Foro Vivo** a Pompei, a due passi dagli Scavi.
È una sola pagina (`index.html`), senza programmi da installare, in italiano e in inglese.

![Anteprima](anteprima.jpg)

## Cosa c'è dentro

| Parte | Cosa fa |
|---|---|
| **La storia** | Sei capitoli che scorrono come un film: Pompei → Fuoco → Cuore → Margherita → Forno → Tavola. Per ora è disegnata; può diventare un video vero (vedi sotto). |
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

## Pubblicazione

Ogni modifica caricata su `main` viene **provata** (computer e telefono, italiano e inglese) e, se la prova passa, **pubblicata da sola** su GitHub Pages (`.github/workflows/pubblica.yml`).

La prima volta va acceso una volta: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Per provare in locale: `node prove/prova.js` (serve Playwright).

## Ancora da fare

- Telefono, WhatsApp, indirizzo e orari in `CONTATTI`.
- Le foto o il video veri.
- I prezzi nel menù, se si vogliono.
- Quando c'è l'indirizzo definitivo del sito (per esempio forovivo.it), scrivere l'indirizzo completo di `anteprima.jpg` in `og:image`, così l'anteprima compare quando il link viene condiviso su WhatsApp.
