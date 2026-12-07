# 03: Monitor de órdenes

**Asignado:** Sebastián Caparroz
**Estimación:** 10 h (back 4 h + front 6 h)
**Repo:** backend y frontend

**Qué hay que hacer:** el operador ve una tabla con todas las órdenes y, para cada una: número, estado, camión (patente), preset, carga actual (última masa acumulada), última temperatura, densidad y caudal, ETA y tiempo transcurrido desde el inicio de la carga (solo estado 2). Puede filtrar por estado, ordenar por estado y otros criterios, y paginar. Clic en una orden lleva al detalle (ticket 04).

**Bloqueado por:** 02 (solo la parte de front; el endpoint del back se puede hacer ya)

**Estado:** ready-for-agent

**Backend**
- [ ] `GET /api/v1/ordenes` con `Pageable`: filtro opcional `estado`, ordenamiento por `estado`, `numeroOrden`, `fechaRecepcion`, `fechaCargaPrevista`
- [ ] Responde un DTO (no la entidad): número, estado, patente, preset, `ultimaMasaAcumulada`, `ultimaTemperatura`, `ultimaDensidad`, `ultimoCaudal`, `fechaInicioCarga`, `fechaUltimoDato`, `fechaRecepcion`, `fechaCargaPrevista`
- [ ] Roles: OPERADOR y ADMIN
- [ ] Documentado en Swagger (ejemplo y códigos de respuesta) y request en Postman

**Frontend**
- [ ] Tabla paginada con los campos de arriba y el estado con texto y color (1 Pendiente de pesaje inicial, 2 Con pesaje inicial, 3 Cerrada para carga, 4 Finalizada)
- [ ] Filtro por estado y ordenamiento por columnas (lo resuelve el back)
- [ ] ETA = (preset − masa acumulada) / caudal, en el front; sin caudal o sin lecturas muestra "—"
- [ ] Tiempo transcurrido = ahora − `fechaInicioCarga`, solo estado 2, refrescando cada segundo
- [ ] Clic en una fila navega a `/ordenes/{numeroOrden}`
