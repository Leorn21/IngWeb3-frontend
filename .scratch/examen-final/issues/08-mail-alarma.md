# 08: Mail de alarma asíncrono

**Asignado:** Valentina Beas
**Estimación:** 5 h
**Repo:** backend

**Qué hay que hacer:** cuando se crea una alarma de temperatura, los destinatarios configurados reciben un mail con el número de orden, la fecha, la temperatura y los valores del momento. Si el SMTP falla o tarda, la lectura del caudalímetro se guarda igual y responde enseguida.

**Bloqueado por:** 07

**Estado:** ready-for-agent

- [ ] `spring-boot-starter-mail` en el `pom.xml`
- [ ] SMTP (host, puerto, usuario, contraseña) y destinatarios (`alarma.mail.destinatarios`, lista separada por comas) por variables de entorno; la contraseña nunca en el repo
- [ ] Listener de `AlarmaCreadaEvent` con `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` (`@EnableAsync`)
- [ ] Errores de envío capturados y logueados, sin afectar la lectura
- [ ] Variables nuevas en `infra/.env.example` y explicadas en el README
- [ ] Cuenta de envío del grupo (por ejemplo, Gmail con contraseña de aplicación) probada de punta a punta
