# 06: Tiempo real con WebSocket (STOMP)

**Asignado:** Mirko Bubica
**Estimación:** 10 h (back 5 h + front 5 h)
**Repo:** backend y frontend

**Qué hay que hacer:** mientras el caudalímetro manda lecturas (Postman Runner), el monitor y el detalle de la orden se actualizan solos, sin refrescar la página: carga actual, temperatura, densidad, caudal, ETA y cambios de estado.

**Bloqueado por:** 03 (para el monitor) y 04 (para el detalle; se puede empezar con el monitor)

**Estado:** ready-for-agent

**Backend**
- [ ] `spring-boot-starter-websocket` y configuración STOMP con endpoint `/api/v1/ws` y broker simple (`/topic`)
- [ ] Autenticación del WebSocket con el JWT en el frame `CONNECT` (header `Authorization`), rechazando INTEGRATION
- [ ] Publicación en `/topic/ordenes` cada vez que llega una lectura válida o cambia el estado de una orden, con el mismo DTO del listado (ticket 03)
- [ ] Publicar después del commit (evento + `@TransactionalEventListener`) para no mandar datos que después hacen rollback
- [ ] Documentado en README y `docs/decisiones.md` (por qué WebSocket y no polling)

**Frontend**
- [ ] Servicio STOMP (`@stomp/rx-stomp`) que conecta con el token, reconecta y se desconecta en el logout
- [ ] El monitor actualiza la fila de la orden recibida (o la agrega si es nueva)
- [ ] El detalle actualiza sus valores y agrega el punto a los gráficos si es la orden abierta
- [ ] Indicador de conexión en vivo en el header
- [ ] La ruta `/api/v1/ws` funciona a través de nginx (include de WebSocket del ticket 01)
