#!/usr/bin/env bash
# Trasforma le clip della storia in fotogrammi per il sito.
# Uso:  strumenti/fotogrammi.sh clip1.mp4 clip2.mp4 clip3.mp4 clip4.mp4 clip5.mp4
# Opzioni (variabili d'ambiente):
#   QUANTI=180      quanti fotogrammi in tutto (più sono, più è fluido, più pesa)
#   LARGHEZZA=1600  larghezza delle immagini in pixel
#   QUALITA=70      qualità WebP (0-100)
# Serve ffmpeg. Scrive in storia/ e aggiorna da solo il numero in index.html.
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -ge 1 ] || { echo "Dammi almeno una clip: strumenti/fotogrammi.sh clip1.mp4 ..."; exit 1; }
QUANTI=${QUANTI:-180}; LARGHEZZA=${LARGHEZZA:-1600}; QUALITA=${QUALITA:-70}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

# 1. stesse misure per tutte le clip, poi un video unico
i=0
for c in "$@"; do
  i=$((i+1))
  ffmpeg -v error -y -i "$c" -an -vf "scale=${LARGHEZZA}:-2:flags=lanczos,fps=30,format=yuv420p" -c:v libx264 -crf 16 "$tmp/p$i.mp4"
  echo "file '$tmp/p$i.mp4'" >> "$tmp/elenco.txt"
done
ffmpeg -v error -y -f concat -safe 0 -i "$tmp/elenco.txt" -c copy "$tmp/tutto.mp4"

# 2. fotogrammi distribuiti su tutta la durata
durata=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$tmp/tutto.mp4")
fps=$(python3 -c "print($QUANTI/float('$durata'))")
rm -f storia/f*.webp
ffmpeg -v error -y -i "$tmp/tutto.mp4" -vf "fps=$fps" -frames:v "$QUANTI" -c:v libwebp -quality "$QUALITA" storia/f%04d.webp
n=$(ls storia/f*.webp | wc -l)

# 3. il sito usa i fotogrammi al posto del disegno
sed -i -E "s/(const STORIA_FOTOGRAMMI = \{[^}]*numero: )[0-9]+/\1$n/" index.html
peso=$(du -ch storia/f*.webp | tail -1 | cut -f1)
echo "Fatto: $n fotogrammi in storia/ ($peso). index.html aggiornato."
