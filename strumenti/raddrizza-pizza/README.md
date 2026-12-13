# Raddrizza pizza

Fa diventare la foto vera di una pizza, anche scattata di sbieco al tavolo, la pizza tonda vista dall'alto che gira nella giostra del sito: cornicione a cerchio con la crosta vera tutto intorno, ripieni coi colori pieni, ombra morbida sotto, fondo trasparente.

<img src="../../foto/pizze/diavoletta.webp" width="320" alt="La Diavoletta raddrizzata">

## Come lavora
1. Dai punti segnati sul bordo dei ripieni trova da dove è stata scattata la foto (quanto è inclinata la fotocamera e quanto è storta).
2. Raddrizza i ripieni come se li guardassi dall'alto.
3. Rifà il cornicione a cerchio con la crosta della foto, presa angolo per angolo dal bordo dei ripieni al bordo della pizza. Dove la foto è sfocata (di solito il lato lontano) usa un pezzo di cornicione nitido.
4. Esce una WebP 800×800 in `foto/pizze/`, più una prova su fondo scuro accanto alla foto.

## Come si usa
1. Una volta sola: `pip install numpy scipy opencv-python-headless`
2. Copia `diavoletta.json` in una scheda nuova, per esempio `margherita.json`, e cambia `nome`, `uscita` e i punti, in pixel della foto dritta (x verso destra, y verso il basso):
   - `bordo_ripieni`: 30–40 punti in giro, dove finiscono i ripieni e comincia il cornicione;
   - `bordo_pizza`: 40–50 punti sul bordo esterno, in ordine, tutto intorno. Dove la pizza esce dalla foto si segue il bordo della foto; piatti, posate e bicchieri restano fuori.
3. Lancia, dalla cartella del sito:
   `python3 strumenti/raddrizza-pizza/raddrizza.py strumenti/raddrizza-pizza/margherita.json ~/Scaricati/margherita.jpg`
4. Guarda la prova (`…-tonda-prova.png` accanto alla foto). Uno scarto sotto 0,06 vuol dire punti coerenti.
5. In `index.html` aggiungi la pizza in `FOTO_PIZZE` (il nome come nel menù).

La foto originale non va nel repository: resta a chi l'ha scattata. Nel repository ci sono la scheda e la pizza tonda.

## Regolazioni della scheda
Gli angoli partono da destra e girano in senso orario: 0° a destra, 90° in basso (il lato vicino a chi scatta), 180° a sinistra, 270° in alto (il lato lontano).

- `camera.f`: la lunghezza focale in pixel. Se manca vale 0,73 × la larghezza della foto, cioè la fotocamera principale di un telefono. `cx` e `cy` (il centro della foto) si possono cambiare per foto ritagliate.
- `ripieni.davanti`, `dietro`, `lati`: quanto arrivano verso il cornicione i ripieni raddrizzati. Si abbassano se nella prova si vede la parete interna del cornicione.
- `ripieni.sposta_y`: sposta un filo i ripieni verso il lato lontano (negativo) o vicino (positivo).
- `arco_rifatto` (si può togliere): l'arco di cornicione da rifare (`centro` e `mezza_ampiezza`, in gradi) e di quanti gradi girare per prendere il pezzo nitido (`sposta`). Se la foto è presa dall'alto e il cornicione è nitido tutto intorno, non serve.
