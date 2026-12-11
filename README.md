# GasLogix · Frontend

Frontend web de GasLogix (Trabajo Integrador de **Ingeniería Web 3**): autenticación, monitoreo en tiempo real
de las órdenes de carga, gestión de alarmas de temperatura y visualización de conciliaciones.

- Backend: [zsebas7/IngWeb3](https://github.com/zsebas7/IngWeb3)
- Stack: Angular 22 (standalone) · Angular Material · nginx + Docker Compose

## Entorno de desarrollo

```
Navegador ──> http://localhost (nginx, contenedor)
                ├── /            ──> ng serve en tu máquina (puerto 4200, recarga en vivo)
                ├── /api/        ──> backend-gaslogix:8080 (REST y WebSocket)
                ├── /swagger-ui  ──> backend-gaslogix:8080
                └── /adminer/    ──> adminer-gaslogix:8080 ──> mysql-gaslogix:3306
```

El front y la API salen por el mismo origen, así que no hace falta CORS.

### Requisitos

- Node.js 22.22.3+ o 24.15+ (lo pide Angular 22) y npm
- Docker con el plugin `compose`, usable sin `sudo` (usuario en el grupo `docker`)
- Puertos 80, 8080 y 3306 libres: si tenés levantado el compose de `IngWeb3/infra`, bajalo antes
  (`docker compose down`) o cambiá los puertos en `.env`
- `dialog` para el menú de ramas: `sudo apt install dialog`
- Java y Maven **no** hacen falta: el backend se compila dentro de Docker

### Primera vez

```bash
npm install
cp .env.example .env          # opcional: el script lo crea si no existe
```

### Levantar el backend (y cada vez que quieras actualizarlo)

```bash
./build-back-dev.sh           # menú para elegir la rama de zsebas7/IngWeb3
./build-back-dev.sh develop   # o directo, sin menú
```

El script clona la rama en `/tmp/gaslogix-backend`, copia `schema.sql` y `data.sql` para MySQL, genera la
imagen `gaslogix-backend:dev` y levanta nginx, backend, MySQL y Adminer. Si la rama trae un `schema.sql`
distinto al de la base actual, pregunta si recrearla.

### Levantar el front

```bash
npm start
```

| Qué | URL |
| --- | --- |
| Front | http://localhost |
| Swagger | http://localhost/swagger-ui.html |
| Adminer | http://localhost/adminer/ (servidor `mysql-gaslogix`, base `gaslogix`, usuario y contraseña de `.env`) |
| API directa (Postman) | http://localhost:8080 |
| Front sin nginx | http://localhost:4200 (usa `proxy.conf.json` para `/api`) |

Usuarios de prueba: `admin` / `Admin.2026` y `operador` / `Operador.2026`. El usuario `caudalimetro` no entra
al front.

### Comandos útiles

```bash
docker compose ps                      # estado de los contenedores
docker logs -f backend-gaslogix        # logs del backend
docker compose down                    # bajar todo (mantiene la base)
docker compose down -v                 # bajar todo y borrar la base
```

Si algún puerto está ocupado, cambialo en `.env` (`NGINX_HOST_PORT`, `BACKEND_HOST_PORT`, `DB_HOST_PORT`).

## Estructura

```
├── docker-compose.yml        nginx + backend + MySQL + Adminer (desarrollo)
├── build-back-dev.sh         clona y compila el backend desde una rama
├── infra-dev/
│   ├── nginx/                default.conf e includes (proxy y WebSocket)
│   └── mysql/init/           schema.sql y data.sql copiados por el script (no se versionan)
├── proxy.conf.json           proxy de ng serve para trabajar sin nginx
└── src/
    ├── environments/         URLs de la API y del WebSocket (relativas)
    └── app/
        ├── core/
        │   ├── alarmas/      contador de alarmas pendientes del header y aviso de alarma nueva
        │   ├── api/          servicios HTTP y modelos de la API (órdenes y alarmas)
        │   ├── auth/         AuthService (login, sesión, roles), guards
        │   ├── http/         interceptores (token y 401, avisos de error), mensajes de error
        │   └── websocket/    TiempoRealService: conexión STOMP con el token y órdenes y alarmas en vivo
        │                     (/topic/ordenes y /topic/alarmas)
        ├── layout/           header (conexión en vivo, alarmas pendientes, usuario, rol, logout)
        ├── shared/           cálculos de carga (ETA, tiempo transcurrido), estados de la orden, reloj,
        │                     qué hacer con cada orden que llega en vivo (monitor y detalle), textos y filtros de alarmas
        └── features/         pantallas (una carpeta por pantalla): login, ordenes (monitor y detalle),
                              alarmas (listado y diálogo de aceptación)
```

## Integrantes

- Beas, Valentina
- Bubica, Mirko
- Caparroz, Sebastián
- Ruiz Notari, Leonel
