# 07: Alarma de temperatura (backend)

**Asignado:** Valentina Beas
**Estimación:** 8 h
**Repo:** backend

**Qué hay que hacer:** cuando llega una lectura válida con temperatura por encima del umbral configurado, se registra una alarma para esa orden. Mientras esa alarma esté pendiente no se crea otra para la misma orden. Un OPERADOR o ADMIN puede listar las alarmas y aceptarlas, y queda registrado quién, cuándo y con qué observación. Las lecturas con temperatura alta se siguen aceptando.

**Bloqueado por:** nada (se puede empezar ya)

**Estado:** ready-for-agent

- [ ] Tabla `alarma` en `schema.sql`: orden, temperatura que la disparó, masa, densidad y caudal del momento, fecha, estado (PENDIENTE / ACEPTADA), usuario que aceptó, fecha de aceptación, observación (opcional)
- [ ] Entidad, repositorio y business
- [ ] Umbral en `application.properties` (`alarma.temperatura.umbral`), con override por variable de entorno
- [ ] Detección en `CargaBusiness.recibirDatoCarga` después de validar la lectura; regla de no repetir: si la orden ya tiene una alarma pendiente, no se crea otra
- [ ] Al crear la alarma se publica un evento de Spring (`AlarmaCreadaEvent`) que usan el mail (08) y el WebSocket (09)
- [ ] `GET /api/v1/alarmas?estado=&numeroOrden=` (paginado) y `POST /api/v1/alarmas/{id}/aceptar` con `{ "observacion": "..." }`, que guarda `getUserLogged()` y la fecha; 409 si ya estaba aceptada
- [ ] Roles: OPERADOR y ADMIN (INTEGRATION no)
- [ ] Una alarma pendiente no bloquea el cierre de la orden (anotado en `docs/decisiones.md`)
- [ ] Swagger y carpeta de Postman con tests
