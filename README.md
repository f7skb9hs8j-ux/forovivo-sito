# Foro Vivo · il sito

Il sito del ristorante **Foro Vivo** a Pompei, a due passi dagli Scavi.
È una sola pagina (`index.html`), senza programmi da installare, in cinque lingue: italiano, inglese, francese, tedesco e spagnolo (si scelgono dal bottone in alto a destra).

![Anteprima](anteprima.jpg)

## Cosa c'è dentro

| Parte | Cosa fa |
|---|---|
| **La storia in 3D** | Sei capitoli che scorrono come un film: Pompei → Fuoco → Cuore → Margherita → Forno → Tavola. È un mondo 3D vero (three.js): si apre al buio tra le rovine di Pompei in controluce (l'arco d'ingresso, le case, il Foro e il Tempio), la luce sale e la telecamera entra sotto l'arco, vola tra le colonne del Foro, sale sul Vesuvio, entra nella lava, scende sulla Margherita, la regina (pomodoro, fior di latte sciolto e foglie di basilico, tutto in 3D) e arriva al forno a legna. La Superior è pronta nel codice: `nuovaPizza("superior")` in `js/scena3d.js`. Nei cambi di scena c'è un colpo di zoom con scie di luce, e i titoli entrano lettera per lettera. Se il telefono fatica, abbassa da solo la qualità; se non regge il 3D, si vede la versione disegnata. Può diventare anche un video vero (vedi sotto). |
| **La giostra delle pizze** | Un anello 3D con le 10 pizze del menù: la Margherita è sempre la prima. Le pizze sono disegnate una per una con i loro ingredienti (`js/pizze.js`); quelle che hanno una foto vera mostrano la foto (vedi sotto). Gira con lo scroll, col dito o con le frecce; davanti c'è sempre una pizza con nome e ingredienti, e il piatto non copre mai il nome. Per cambiare una ricetta basta modificare `RICETTE` in `js/pizze.js`. |
| **I numeri** | Stelle e recensioni su Google, piatti in carta, vini. |
| **Il menù** | Una scheda per sezione, che scorre di lato. I piatti sono quelli del gestionale. |
| **La carta dei vini** | Filtri per bollicine, bianchi, rosati e rossi; «anche al calice» dove serve. |
| **Al bancone** | Caffetteria, spina, spritz, dopo cena, bibite. |
| **Dove siamo** | Chiama, WhatsApp, indicazioni, orari. |

## Le cose da cambiare più spesso

Sono tutte in cima allo script, in `index.html`:

- **`CONTATTI`**: telefono, WhatsApp, indirizzo e orari. Quando scrivi un numero, il pulsante compare da solo; se resta vuoto, il pulsante non si vede.
- **`MENU`**: sezioni e piatti, ognuno con nome, descrizione in italiano e in inglese.
- **`js/lingue.js`**: francese, tedesco e spagnolo. Ogni frase inglese del sito ha la sua traduzione; se cambi o aggiungi una frase in inglese, aggiungila anche lì, altrimenti in quelle lingue resta in inglese.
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

Ogni modifica caricata su `main` viene **provata** (computer e telefono, in tutte e cinque le lingue) e, se la prova passa, **pubblicata da sola** su GitHub Pages (`.github/workflows/pubblica.yml`).

La prima volta va acceso una volta: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Per provare in locale: `node prove/prova.js` (serve Playwright).

## Le foto delle pizze

Una foto vera prende il posto della pizza disegnata nella giostra. Va bene anche scattata di sbieco al tavolo: la foto viene raddrizzata e diventa una pizza tonda vista dall'alto, col cornicione vero tutto intorno, su fondo trasparente. Poi si aggiunge una riga in `FOTO_PIZZE` dentro `index.html`:

```js
const FOTO_PIZZE = {
  "Diavoletta": "foto/pizze/diavoletta.webp"
};
```

Quando la foto è davanti, prende profondità: il cornicione sta sopra, i ripieni sotto, e si muove piano col mouse e con la giostra.
Per il risultato migliore: pizza intera nell'inquadratura, presa dall'alto o di sbieco, con la luce del giorno.
La foto si raddrizza con `strumenti/raddrizza-pizza/` (come si usa è spiegato nel suo README; `diavoletta.json` è l'esempio).

## Ancora da fare

- Telefono, WhatsApp e orari in `CONTATTI` (l'indirizzo c'è).
- Le foto vere delle altre pizze (la Margherita per prima) e il video, se si fa.
- I prezzi nel menù, se si vogliono.
- Quando c'è l'indirizzo definitivo del sito (per esempio forovivo.it), scrivere l'indirizzo completo di `anteprima.jpg` in `og:image`, così l'anteprima compare quando il link viene condiviso su WhatsApp.
