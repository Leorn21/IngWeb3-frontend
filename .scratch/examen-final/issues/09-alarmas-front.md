# 09: Gestión de alarmas en el frontend

**Asignado:** Valentina Beas
**Estimación:** 6 h
**Repo:** backend (mínimo) y frontend

**Qué hay que hacer:** cuando se dispara una alarma, el operador la ve en el momento (aviso en el header con contador de pendientes y notificación), puede ver el listado de alarmas filtrado por estado u orden, y aceptarla con una observación opcional. Al aceptarla, el contador baja para todos los usuarios conectados.

**Bloqueado por:** 06, 07

**Estado:** ready-for-agent

**Backend**
- [ ] Publicar en `/topic/alarmas` al crear y al aceptar una alarma (listener de evento, reutilizando la config STOMP del ticket 06)

**Frontend**
- [ ] Contador de alarmas pendientes en el header y notificación (toast) al recibir una nueva
- [ ] Pantalla `/alarmas` con listado paginado, filtro por estado y por número de orden
- [ ] Diálogo de aceptación con observación opcional que llama a `POST /alarmas/{id}/aceptar`
- [ ] Muestra quién aceptó, fecha, hora y observación en las aceptadas
- [ ] En el detalle de la orden (ticket 04), sección con las alarmas de esa orden
- [ ] En el monitor, marca visual en las órdenes con alarma pendiente
