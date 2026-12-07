# 10: Despliegue en la VM del grupo

**Asignado:** Mirko Bubica
**Estimación:** 8 h
**Repo:** frontend (infra) y backend (properties)

**Qué hay que hacer:** la app completa (front + back + base) corre en la VM asignada al grupo y se accede desde el navegador por su IP o DNS. Conviene empezar temprano solo con el backend y sumar el front cuando exista el ticket 01.

**Bloqueado por:** 01 (para servir el front; el back se puede desplegar ya)

**Estado:** ready-for-agent

- [ ] Acceso por SSH a la VM documentado (sin claves en el repo) y Docker instalado
- [ ] `docker-compose.prod.yml`: nginx sirviendo el build de producción de Angular (`ng build`) + backend + mysql + adminer, sin exponer el puerto de mysql
- [ ] `.env` de producción en la VM: contraseñas de BD propias, `JWT_SECRET` propio, datos SMTP; `.env.example` actualizado
- [ ] `dev.info.enabled=false` en producción (por variable de entorno)
- [ ] Script `deploy.sh` que actualiza back y front en la VM (pull + build + up)
- [ ] Opcional: HTTPS con certificado
- [ ] Documentado en el README (cómo se despliega y cómo se entra)
