# 05: Visualización de la conciliación

**Asignado:** Leonel Ruiz Notari
**Estimación:** 3 h
**Repo:** frontend

**Qué hay que hacer:** en el detalle de una orden finalizada (estado 4) se ve la conciliación: pesaje inicial, pesaje final, neto de balanza, masa del caudalímetro, diferencia, y promedios de temperatura, densidad y caudal. En los demás estados no aparece.

**Bloqueado por:** 04

**Estado:** ready-for-agent

- [ ] Servicio que llama a `GET /api/v1/ordenes/{numeroOrden}/conciliacion` (endpoint existente)
- [ ] Componente de conciliación en el detalle, visible solo en estado 4, con unidades
- [ ] Diferencia destacada (por ejemplo, en color si supera cierto porcentaje)
- [ ] Desde el monitor, acceso directo a la conciliación para órdenes en estado 4
