#!/bin/bash
# Despliegue en la VM: actualiza este repo, genera la imagen del backend desde la rama elegida, compila el
# front y levanta todo con docker-compose.prod.yml. Se puede repetir: solo cambia lo que cambió.
#
# Uso (en la VM, dentro del repo del front):
#   ./deploy.sh            backend desde develop
#   ./deploy.sh main       backend desde esa rama

set -euo pipefail

REPO_BACK=https://github.com/zsebas7/IngWeb3.git
RAMA=${1:-develop}
DIR=$(cd "$(dirname "$0")" && pwd)
CLON_DIR=/tmp/gaslogix-backend-prod
INIT_DIR=$DIR/infra-prod/mysql/init
ENV_FILE=$DIR/.env.prod
COMPOSE="docker compose -f $DIR/docker-compose.prod.yml --env-file $ENV_FILE"
IMAGEN=gaslogix-backend:prod

# Primero se actualiza este repo y se vuelve a ejecutar la versión recién bajada de este script
if [ -z "${GASLOGIX_ACTUALIZADO:-}" ]; then
  echo "==> Actualizando el front ($(git -C "$DIR" branch --show-current))"
  git -C "$DIR" pull --ff-only
  GASLOGIX_ACTUALIZADO=1 exec "$0" "$@"
fi

if [ ! -f "$ENV_FILE" ]; then
  echo "Falta .env.prod: copiar .env.prod.example a .env.prod y completar las contraseñas."
  exit 1
fi

RED_INFRA=$(grep -E '^RED_INFRA=' "$ENV_FILE" | cut -d= -f2)
RED_INFRA=${RED_INFRA:-infra_iw3_default}
if ! docker network inspect "$RED_INFRA" >/dev/null 2>&1; then
  echo "No existe la red $RED_INFRA del nginx de la VM (ver 'docker network ls' y RED_INFRA en .env.prod)."
  exit 1
fi

echo "==> Backend desde la rama: $RAMA"
rm -rf "$CLON_DIR"
git clone --quiet --depth 1 --branch "$RAMA" "$REPO_BACK" "$CLON_DIR"

echo "==> Copiando schema.sql y data.sql para MySQL"
SCHEMA_ANTERIOR=$(cat "$INIT_DIR/01-schema.sql" 2>/dev/null || true)
cp "$CLON_DIR/backend/db/schema.sql" "$INIT_DIR/01-schema.sql"
cp "$CLON_DIR/backend/db/data.sql" "$INIT_DIR/02-data.sql"

echo "==> Generando la imagen $IMAGEN (Maven dentro de Docker)"
docker build --quiet -t "$IMAGEN" "$CLON_DIR/backend" >/dev/null

# Los scripts de MySQL solo corren con la base vacía. Si cambió el esquema, hay que recrearla.
VOLUMEN_EXISTE=$(docker volume ls -q --filter name=gaslogix-prod_mysql-gaslogix-data)
if [ -n "$VOLUMEN_EXISTE" ] && [ -n "$SCHEMA_ANTERIOR" ] && [ "$SCHEMA_ANTERIOR" != "$(cat "$INIT_DIR/01-schema.sql")" ]; then
  echo
  echo "El schema.sql de esta rama es distinto al de la base actual."
  read -r -p "¿Recrear la base? Se pierden las órdenes cargadas [s/N]: " RESP
  if [[ "$RESP" =~ ^[sS]$ ]]; then
    $COMPOSE down -v
  else
    echo "Se mantiene la base actual. Si el backend no arranca, volvé a correr el script y recreala."
  fi
fi

echo "==> Compilando el front y levantando todo"
$COMPOSE up -d --build --force-recreate gaslogix-backend
$COMPOSE up -d --build

# Borra las imágenes viejas que quedaron sin usar después del build
docker image prune -f >/dev/null

echo
echo "Listo:"
echo "  Front:    https://gaslogix.duckdns.org"
echo "  Swagger:  https://gaslogix.duckdns.org/swagger-ui.html"
echo "  Adminer:  https://gaslogix.duckdns.org/adminer/  (servidor gaslogix-mysql, base gaslogix)"
echo "Logs del backend: docker logs -f gaslogix-backend"
