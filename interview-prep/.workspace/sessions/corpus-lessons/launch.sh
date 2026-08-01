#!/usr/bin/env bash
# Generado por /session-sync launch. Feature: corpus-lessons
# Abre una ventana con una pestaña por sesión; cada pestaña corre ccok "/goal <prompt>".
# Las 8 sesiones son independientes: no esperan señales de nadie, arrancan todas juntas.
set -euo pipefail

FEATURE="corpus-lessons"
PROJECT_ROOT="/home/agus/Escritorio/eng-training/interview-prep"
SESSIONS_DIR="$PROJECT_ROOT/.workspace/sessions/$FEATURE"
SIGNALS_DIR="$PROJECT_ROOT/.workspace/signals/$FEATURE"
TABS_DIR="$SESSIONS_DIR/.tabs"

# id|prompt-file|depends_on(csv, vacío si arranca de una)
SESSIONS=(
  "01-javascript|01-javascript.md|"
  "02-typescript|02-typescript.md|"
  "03-sql|03-sql.md|"
  "04-nosql|04-nosql.md|"
  "05-databases|05-databases.md|"
  "06-react|06-react.md|"
  "07-nestjs|07-nestjs.md|"
  "08-fundamentals|08-fundamentals.md|"
)

usage() {
  cat <<USAGE
uso: $(basename "$0") [--dry-run] [--reset] [--only id1,id2]

  --dry-run     muestra la invocación de terminal sin abrir nada
  --reset       borra las señales previas de esta feature antes de lanzar
  --only ids    lanza solo esas sesiones (para relanzar una que murió)

ids disponibles: 01-javascript 02-typescript 03-sql 04-nosql
                 05-databases 06-react 07-nestjs 08-fundamentals
USAGE
}

DRY_RUN=0; RESET=0; ONLY=()
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY_RUN=1 ;;
    --reset)   RESET=1 ;;
    --only)    shift; IFS=',' read -r -a ONLY <<< "${1:-}" ;;
    -h|--help) usage; exit 0 ;;
    *) echo "opción desconocida: $1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done

command -v gnome-terminal >/dev/null 2>&1 || {
  echo "falta gnome-terminal" >&2; exit 1; }

# preflight: todos los prompts existen antes de abrir una sola pestaña
missing=0
for row in "${SESSIONS[@]}"; do
  IFS='|' read -r id file deps <<< "$row"
  [ -f "$SESSIONS_DIR/$file" ] || { echo "falta el prompt: $SESSIONS_DIR/$file" >&2; missing=1; }
done
[ "$missing" -eq 0 ] || exit 1

mkdir -p "$SIGNALS_DIR" "$TABS_DIR"

if [ "$RESET" -eq 1 ]; then
  rm -f "$SIGNALS_DIR"/*.done "$SIGNALS_DIR"/*.failed
  echo "señales borradas: $SIGNALS_DIR"
elif compgen -G "$SIGNALS_DIR/*.done" >/dev/null 2>&1 || compgen -G "$SIGNALS_DIR/*.failed" >/dev/null 2>&1; then
  echo "AVISO: hay señales de una corrida previa en $SIGNALS_DIR" >&2
  ls -1 "$SIGNALS_DIR" >&2
  echo "Usá --reset para empezar limpio." >&2
fi

selected() {
  [ ${#ONLY[@]} -eq 0 ] && return 0
  local o; for o in "${ONLY[@]}"; do [ "$o" = "$1" ] && return 0; done
  return 1
}

args=( --maximize )
for row in "${SESSIONS[@]}"; do
  IFS='|' read -r id file deps <<< "$row"
  selected "$id" || continue
  runner="$TABS_DIR/$id.sh"
  {
    echo '#!/usr/bin/env bash'
    printf '# pestaña %q (regenerado en cada corrida de launch.sh)\n' "$id"
    printf 'printf "\\033]0;%%s\\007" %q\n' "$id"
    printf 'cd %q || exit 1\n' "$PROJECT_ROOT"
    printf 'export GOAL_FILE=%q\n' "$SESSIONS_DIR/$file"
    printf 'export SESSION_NAME=%q\n' "$FEATURE - $id"
    # bash -ic para que el alias ccok (~/.bash_aliases) exista; las vars las expande
    # el shell hijo, así cada argumento llega entero aunque tenga espacios.
    echo "exec bash -ic 'ccok --name \"\$SESSION_NAME\" \"/goal \$GOAL_FILE\"; exec bash'"
  } > "$runner"
  chmod +x "$runner"
  args+=( --tab -t "$id" -e "$runner" )
  echo "tab ${id}${deps:+  (espera: $deps)}"
done

if [ ${#args[@]} -le 1 ]; then
  echo "nada para lanzar (revisá --only)" >&2; exit 1
fi

if [ "$DRY_RUN" -eq 1 ]; then
  printf 'gnome-terminal'; printf ' %q' "${args[@]}"; printf '\n'
  exit 0
fi

# -e está deprecado pero es la única forma de dar un comando distinto por pestaña
# en una sola invocación. El warning de deprecación viene prefijado con "# ";
# lo filtramos sin tapar errores reales.
err="$(gnome-terminal "${args[@]}" 2>&1 >/dev/null)" || { printf '%s\n' "$err" >&2; exit 1; }
[ -n "$err" ] && printf '%s\n' "$err" | grep -v '^# ' >&2 || true
