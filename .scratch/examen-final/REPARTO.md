# GasLogix · Examen final · Reparto de tickets

Alcance: solo monitoreo (el front no crea órdenes ni registra pesajes; eso lo simulan SAP, balanza y caudalímetro con Postman).

| # | Ticket | Repo | Bloqueado por | Asignado | Horas |
|---|---|---|---|---|---|
| 01 | Base del front e infra de desarrollo | front | — | Leonel | 8 |
| 02 | Login, sesión y roles | front | 01 | Leonel | 6 |
| 03 | Monitor de órdenes | back + front | 02 (front) | Sebastián | 10 |
| 04 | Detalle de orden | back + front | 03 | Sebastián | 10 |
| 05 | Visualización de la conciliación | front | 04 | Leonel | 3 |
| 06 | Tiempo real con WebSocket (STOMP) | back + front | 03, 04 | Mirko | 10 |
| 07 | Alarma de temperatura (backend) | back | — | Valentina | 8 |
| 08 | Mail de alarma asíncrono | back | 07 | Valentina | 5 |
| 09 | Gestión de alarmas en el front | back + front | 06, 07 | Valentina | 6 |
| 10 | Despliegue en la VM | infra | 01 (front) | Mirko | 8 |
| 11 | Simulación de carga para la demo | postman | 07 | Mirko | 3 |
| 12 | Cierre: documentación y merge a main | back + front | todos | Leonel | 4 |

## Horas por persona

| Integrante | Tickets | Horas |
|---|---|---|
| Leonel Ruiz Notari | 01, 02, 05, 12 | 21 |
| Sebastián Caparroz | 03, 04 | 20 |
| Valentina Beas | 07, 08, 09 | 19 |
| Mirko Bubica | 06, 10, 11 | 21 |
| **Total** | | **81** |

## Orden de arranque

- **Semana 1:** Leonel 01 → 02 · Sebastián back de 03 y 04 · Valentina 07 → 08 · Mirko 10 (solo back en la VM) y 11.
- **Semana 2:** Sebastián front de 03 y 04 · Mirko 06 · Leonel 05.
- **Semana 3:** Valentina 09 · Mirko 10 con el front · Leonel 12.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Framework | Angular 20+ (standalone), infra copiada de truckflow-ui-web |
| Tiempo real | WebSocket STOMP en `/api/v1/ws` |
| Configuración de la alarma | `application.properties` + variables de entorno |
| Quién acepta alarmas | OPERADOR y ADMIN |
| Alarma | por orden; no bloquea el cierre |
| Mail | evento + listener `@Async` después del commit |
| ETA y tiempo transcurrido | se calculan en el front |
| Despliegue | JAR en contenedor, nginx adelante |
