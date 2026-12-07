# 01: Base del frontend e infraestructura de desarrollo

**Asignado:** Leonel Ruiz Notari
**Estimación:** 8 h
**Repo:** frontend (nuevo)

**Qué hay que hacer:** cualquier integrante clona el repo del front, corre un script que compila el backend desde la rama que elija, levanta todo con `docker compose` y ve la app Angular vacía (layout base) en `http://localhost`, con la API respondiendo en `/api` detrás del mismo nginx. Se toma como modelo la estructura de `truckflow-ui-web` (compose + `infra-dev/` + scripts `build-*`), con Angular moderno en vez de AngularJS.

**Bloqueado por:** nada (se puede empezar ya)

**Estado:** ready-for-agent

- [ ] Proyecto Angular 20+ (standalone components, TypeScript, routing) creado con el CLI en la raíz del repo
- [ ] `docker-compose.yml` con nginx, backend (JAR con el `Dockerfile` del back), mysql 8.4 y adminer en una red propia
- [ ] `infra-dev/nginx/` con la config: `/` → front, `/api/` → backend, `/adminer/` → adminer, e include para WebSocket (`Upgrade`/`Connection`) listo para el ticket 06
- [ ] `build-back-dev.sh`: elige rama del repo `zsebas7/IngWeb3` (con `dialog`), clona en `/tmp`, compila la imagen del backend y reinicia solo ese contenedor
- [ ] MySQL inicializa con `backend/db/schema.sql` y `data.sql` del repo del back
- [ ] `proxy.conf.json` para `ng serve` (`/api` → `localhost:8080`), para no necesitar CORS en desarrollo
- [ ] `environment.ts` con la URL base de la API y del WebSocket (relativas: `/api/v1`, `/api/v1/ws`)
- [ ] Layout base (header con logo de GasLogix de `docs/logo/`, contenedor de páginas) y librería de UI elegida (Angular Material o Bootstrap)
- [ ] `.gitignore` (sin `node_modules`, `dist`, `.angular`, ni `.env`)
- [ ] README: requisitos, cómo correr `build-back-dev.sh`, `docker compose up` y `npm start`
