# 04: Detalle de orden

**Asignado:** Sebastián Caparroz
**Estimación:** 10 h (back 4 h + front 6 h)
**Repo:** backend y frontend

**Qué hay que hacer:** desde el monitor, el operador abre una orden y ve todos sus datos (camión, chofer, cliente, producto, preset, tara, pesaje final), la línea de tiempo con la fecha de cada evento (recepción, pesaje inicial, inicio y fin de carga, pesaje final), los últimos valores de la carga, ETA y tiempo transcurrido (estado 2), y gráficos de temperatura, densidad y caudal a partir de las lecturas guardadas.

**Bloqueado por:** 03

**Estado:** ready-for-agent

**Backend**
- [ ] `GET /api/v1/ordenes/{numeroOrden}`: DTO con todos los datos y fechas de la orden (404 si no existe)
- [ ] `GET /api/v1/ordenes/{numeroOrden}/detalles`: lecturas de `detalle_carga` ordenadas por fecha
- [ ] Roles: OPERADOR y ADMIN; Swagger y Postman

**Frontend**
- [ ] Pantalla `/ordenes/:numeroOrden` con datos, línea de tiempo de estados y últimos valores
- [ ] ETA y tiempo transcurrido reutilizando el cálculo del ticket 03 (sacarlo a un servicio/pipe común)
- [ ] Gráficos de temperatura, densidad y caudal en el tiempo (por ejemplo, ng2-charts / Chart.js)
- [ ] Lugar reservado para la conciliación (ticket 05) y las alarmas de la orden (ticket 09)
