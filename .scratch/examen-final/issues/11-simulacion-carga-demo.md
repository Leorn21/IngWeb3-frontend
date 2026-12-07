# 11: Simulación de carga para la demo

**Asignado:** Mirko Bubica
**Estimación:** 3 h
**Repo:** backend (carpeta `postman/`)

**Qué hay que hacer:** con el Collection Runner de Postman se simula una carga completa de una orden: ~300 lecturas, una por segundo, con masa creciente hasta el preset y algunas lecturas por encima del umbral de temperatura, para mostrar en la presentación el monitor en vivo y el disparo de la alarma.

**Bloqueado por:** 07

**Estado:** ready-for-agent

- [ ] Script o JSON de datos con ~300 lecturas coherentes (masa creciente, caudal y densidad realistas, temperatura que cruza el umbral un rato)
- [ ] Request del Runner que usa las variables del archivo de datos y el token del caudalímetro
- [ ] Guion de la demo paso a paso (recepción → pesaje inicial → validar contraseña → runner → aceptar alarma → cierre → pesaje final → conciliación) en el README o en `docs/`
