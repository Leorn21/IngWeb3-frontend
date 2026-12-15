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

## Despliegue en la VM

**https://gaslogix.duckdns.org**

```
Navegador ──> https://gaslogix.duckdns.org:443
                └── nginx de la VM (~/infra_iw3: HTTPS con Let's Encrypt, un bloque por dominio)
                      └── gaslogix-front (nginx con el build de Angular)
                            ├── /            ──> archivos del build (las rutas de Angular devuelven index.html)
                            ├── /api/        ──> gaslogix-backend:8080 (REST y WebSocket)
                            ├── /swagger-ui  ──> gaslogix-backend:8080
                            └── /adminer/    ──> gaslogix-adminer:8080 ──> gaslogix-mysql:3306
```

Ningún contenedor de GasLogix publica puertos: solo `gaslogix-front` está en la red de Docker de `~/infra_iw3`,
y el backend y la base quedan accesibles únicamente desde él.

| Qué | URL |
| --- | --- |
| Front | https://gaslogix.duckdns.org |
| Swagger | https://gaslogix.duckdns.org/swagger-ui.html |
| Adminer | https://gaslogix.duckdns.org/adminer/ (servidor `gaslogix-mysql`, base `gaslogix`, datos de `.env.prod`) |

### Acceso

`ssh user@web3bubica.duckdns.org` (la VM es del grupo; la contraseña no se versiona). Ubuntu 18.04 con Docker y
Compose v2. Desde afuera solo llegan los puertos 22 y 443 (y el 80 para validar los certificados).

### Primera vez

```bash
# 1. Swap de 2 GB (la VM tiene 3,4 GB de RAM y compila Angular y Maven)
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# 2. Repo y variables de producción
git clone https://github.com/Leorn21/IngWeb3-frontend.git ~/gaslogix && cd ~/gaslogix
cp .env.prod.example .env.prod && nano .env.prod     # contraseñas propias, JWT_SECRET, mail

# 3. Levantar GasLogix
./deploy.sh

# 4. Certificado del dominio y bloque en el nginx de la VM
sudo certbot certonly --standalone -d gaslogix.duckdns.org
sudo cp /etc/letsencrypt/live/gaslogix.duckdns.org/fullchain.pem ~/infra_iw3/nginx/cert/gaslogix_fullchain.pem
sudo cp /etc/letsencrypt/live/gaslogix.duckdns.org/privkey.pem ~/infra_iw3/nginx/cert/gaslogix_privkey.pem
sudo chmod 644 ~/infra_iw3/nginx/cert/*.pem
cp infra-prod/gaslogix.duckdns.org.conf ~/infra_iw3/nginx/
cd ~/infra_iw3 && docker compose restart nginx
```

### Actualizar

```bash
cd ~/gaslogix && ./deploy.sh          # backend desde develop
./deploy.sh main                      # o desde otra rama
```

`deploy.sh` hace `git pull` de este repo, clona el backend de la rama elegida, copia `schema.sql` y `data.sql`,
genera las imágenes y levanta todo con `docker-compose.prod.yml`. Si cambió el esquema, pregunta si recrear la base.
En producción `DEV_INFO_ENABLED=false`: los errores no muestran detalle técnico.

Particularidades de la VM (Ubuntu 18.04, Docker 24): MySQL es 8.0.33, como la infra de la materia, porque las
imágenes de 8.4 necesitan una CPU x86-64-v2; y las imágenes se generan con el compilador clásico
(`DOCKER_BUILDKIT=0`), porque el BuildKit de esa versión pierde el comando de arranque de la imagen.

### Certificados

certbot los renueva solo, pero el nginx de la VM usa copias en `~/infra_iw3/nginx/cert/`. Después de cada
renovación (`sudo certbot certificates` muestra los vencimientos) hay que volver a copiar los `.pem` y reiniciar
ese nginx (paso 4, sin el `certonly`).

### Comandos útiles

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps    # estado
docker logs -f gaslogix-backend                                      # logs del backend
```

## Estructura

```
├── docker-compose.yml        nginx + backend + MySQL + Adminer (desarrollo)
├── docker-compose.prod.yml   front + backend + MySQL + Adminer (VM)
├── Dockerfile                build de producción del front (ng build) servido por nginx
├── build-back-dev.sh         clona y compila el backend desde una rama
├── deploy.sh                 despliegue en la VM
├── infra-dev/
│   ├── nginx/                default.conf e includes (proxy y WebSocket)
│   └── mysql/init/           schema.sql y data.sql copiados por el script (no se versionan)
├── infra-prod/
│   ├── nginx/                default.conf del contenedor del front e includes
│   ├── mysql/init/           schema.sql y data.sql copiados por deploy.sh (no se versionan)
│   └── gaslogix.duckdns.org.conf   bloque HTTPS para el nginx de la VM
├── proxy.conf.json           proxy de ng serve para trabajar sin nginx
└── src/
    ├── environments/         URLs de la API y del WebSocket (relativas)
    └── app/
        ├── core/
        │   ├── alarmas/      contador de alarmas pendientes del header, aviso de alarma nueva y su sonido
        │                     (con notificación del sistema si la pestaña está en segundo plano)
        │   ├── api/          servicios HTTP y modelos de la API (órdenes, alarmas, configuración de la alarma y
        │   │                 pasos del circuito para el simulador)
        │   ├── auth/         AuthService (login, sesión, roles), guards (sesión, invitado, admin)
        │   ├── dev/          simulación de la página Dev: demora y error de los pedidos (solo ADMIN)
        │   ├── http/         interceptores (token y 401, avisos de error), mensajes de error
        │   ├── navegacion/   guard de cambios sin guardar (pregunta antes de salir de un formulario)
        │   ├── tema/         TemaService: modo claro u oscuro (sigue al sistema y recuerda la elección)
        │   └── websocket/    TiempoRealService: conexión STOMP con el token y órdenes y alarmas en vivo
        │                     (/topic/ordenes y /topic/alarmas)
        ├── layout/           header (conexión en vivo, sonido, modo oscuro, alarmas pendientes, usuario,
        │                     rol, logout) y
        │                     menú lateral (Inicio, Órdenes, Alarmas, Configuración, y Simulador y Dev
        │                     para el admin)
        ├── shared/           cálculos de carga (ETA, tiempo transcurrido), estados de la orden, reloj,
        │                     qué hacer con cada orden que llega en vivo (monitor y detalle), textos y filtros de alarmas,
        │                     skeleton (carga), tarjeta de métrica, colores del tema para los gráficos,
        │                     diálogo de confirmación y validadores de formularios
        └── features/         pantallas (una carpeta por pantalla): login, inicio (resumen por estado y
                              últimas órdenes), ordenes (monitor y detalle),
                              alarmas (listado y diálogo de aceptación), dev (simulación, solo ADMIN),
                              configuracion-alarma (umbral y destinatarios; edita solo ADMIN),
                              simulador (recorrido completo de una orden con la API real, solo ADMIN),
                              no-encontrada (página 404)
```

## Integrantes

- Beas, Valentina
- Bubica, Mirko
- Caparroz, Sebastián
- Ruiz Notari, Leonel
