#!/bin/bash
# Clona el backend de GasLogix desde la rama elegida, genera la imagen Docker y levanta el entorno de
# desarrollo (nginx + backend + MySQL + Adminer).
#
# Uso:
#   ./build-back-dev.sh            menú para elegir la rama (necesita `dialog`)
#   ./build-back-dev.sh develop    sin menú, usando esa rama

set -euo pipefail

REPO_BACK=https://github.com/zsebas7/IngWeb3.git
DIR=$(cd "$(dirname "$0")" && pwd)
CLON_DIR=/tmp/gaslogix-backend
INIT_DIR=$DIR/infra-dev/mysql/init
COMPOSE="docker compose -f $DIR/docker-compose.yml --env-file $DIR/.env"
IMAGEN=gaslogix-backend:dev

if [ ! -f "$DIR/.env" ]; then
  echo "No existe .env: se crea a partir de .env.example."
  cp "$DIR/.env.example" "$DIR/.env"
fi

elegir_rama() {
  local opciones=() rama
  while read -r rama; do
    opciones+=("$rama" "")
  done < <(git ls-remote --heads "$REPO_BACK" | awk -F 'refs/heads/' '{print $2}')
  dialog --stdout --default-item develop --menu "Rama del backend a desplegar" 0 0 0 "${opciones[@]}"
}

if [ $# -ge 1 ]; then
  RAMA=$1
else
  if ! command -v dialog >/dev/null; then
    echo "Falta 'dialog' (sudo apt install dialog) o pasá la rama como parámetro: ./build-back-dev.sh develop"
    exit 1
  fi
  RAMA=$(elegir_rama) || true
  clear
fi

if [ -z "${RAMA:-}" ]; then
  echo "Hay que elegir una rama para continuar."
  exit 1
fi

echo "==> Backend desde la rama: $RAMA"
rm -rf "$CLON_DIR"
git clone --quiet --depth 1 --branch "$RAMA" "$REPO_BACK" "$CLON_DIR"

if [ ! -f "$CLON_DIR/backend/pom.xml" ]; then
  echo "No se encontró backend/pom.xml en la rama $RAMA."
  exit 1
fi

echo "==> Copiando schema.sql y data.sql para MySQL"
SCHEMA_ANTERIOR=$(cat "$INIT_DIR/01-schema.sql" 2>/dev/null || true)
cp "$CLON_DIR/backend/db/schema.sql" "$INIT_DIR/01-schema.sql"
cp "$CLON_DIR/backend/db/data.sql" "$INIT_DIR/02-data.sql"

echo "==> Generando la imagen $IMAGEN (Maven dentro de Docker, la primera vez tarda)"
docker build --quiet -t "$IMAGEN" "$CLON_DIR/backend" >/dev/null

# Los scripts de MySQL solo corren con la base vacía. Si cambió el esquema, hay que recrearla.
VOLUMEN_EXISTE=$(docker volume ls -q --filter name=gaslogix-dev_mysql-gaslogix-data)
if [ -n "$VOLUMEN_EXISTE" ] && [ -n "$SCHEMA_ANTERIOR" ] && [ "$SCHEMA_ANTERIOR" != "$(cat "$INIT_DIR/01-schema.sql")" ]; then
  echo
  echo "El schema.sql de esta rama es distinto al de la base actual."
  read -r -p "¿Recrear la base? Se pierden los datos cargados [s/N]: " RESP
  if [[ "$RESP" =~ ^[sS]$ ]]; then
    $COMPOSE down -v
  else
    echo "Se mantiene la base actual. Si el backend no arranca, volvé a correr el script y recreala."
  fi
fi

echo "==> Levantando el entorno"
$COMPOSE up -d --force-recreate backend-gaslogix
$COMPOSE up -d

echo
echo "Listo. Ahora corré 'npm start' y abrí:"
echo "  Front:    http://localhost"
echo "  Swagger:  http://localhost/swagger-ui.html"
echo "  Adminer:  http://localhost/adminer/  (servidor mysql-gaslogix, base gaslogix)"
echo "Logs del backend: docker logs -f backend-gaslogix"
