# Uso: sh roda2.sh <teste>.js   (liga o servidor falso na porta 8932 e roda o teste)
# Espera: <raiz>/teste/falso.py e exemplo.js, o site em <raiz>/web/ e este script com os testes numa pasta pw/.
RAIZ="${RAIZ:-$(cd "$(dirname "$0")/../.." && pwd)}"; TMP="${TMPDIR:-/tmp}"
kill $(cat "$TMP/falso.pid") 2>/dev/null; sleep .5
python3 "$RAIZ/teste/falso.py" > "$TMP/falso.log" 2>&1 & echo $! > "$TMP/falso.pid"
sleep 1.5; node "$(dirname "$0")/$1" 2>&1 | cut -c1-700
