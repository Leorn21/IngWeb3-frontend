# 02: Login, sesión y roles

**Asignado:** Leonel Ruiz Notari
**Estimación:** 6 h
**Repo:** frontend

**Qué hay que hacer:** el usuario entra con su usuario y contraseña; si el login es correcto ve el monitor y su nombre/rol en el header, puede cerrar sesión, y cuando el token vence (8 h) o la API responde 401 vuelve al login. El usuario `caudalimetro` (`ROLE_INTEGRATION`) no puede entrar al front.

**Bloqueado por:** 01

**Estado:** ready-for-agent

- [ ] Pantalla de login que usa `POST /api/v1/login` y muestra el mensaje de error del backend
- [ ] `AuthService`: guarda token, usuario y roles (en `localStorage`), expone si hay sesión y el rol actual
- [ ] Interceptor HTTP que agrega `Authorization: Bearer <token>` y ante 401 limpia la sesión y redirige al login
- [ ] Guard de rutas: sin sesión → login; con rol `INTEGRATION` → mensaje de acceso denegado
- [ ] Header con nombre de usuario, rol y botón de logout
- [ ] Manejo común de errores HTTP (403, 404, 409, 500) mostrando el mensaje del formato de error estándar del back
